import { Command } from 'commander'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import loadJobs from './utils/loadJobs.js'
import rabbit from './database/connections/rabbit.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const program = new Command()

program
    .name('worker')
    .description('Worker RabbitMQ')
    .option('--queue <queue>', 'Nome da fila RabbitMQ')
    .parse(process.argv)

const options = program.opts()
const queue = options.queue || 'default'

const jobsPath = path.join(__dirname, 'app', 'Jobs')
const jobs = await loadJobs(jobsPath)

if (Object.keys(jobs).length === 0) {
    console.warn('Atenção: nenhum job registrado em app/Jobs')
}

process.on('SIGINT', async () => {
    console.log('\nEncerrando worker...')
    await rabbit.close()
    process.exit(0)
})

process.on('SIGTERM', async () => {
    console.log('\nEncerrando worker...')
    await rabbit.close()
    process.exit(0)
})

await rabbit.connect()

console.log(`Worker iniciado. Aguardando mensagens na fila: ${queue}`)

await rabbit.consume(queue, async (message, channel) => {
    try {
        const { job, payload } = JSON.parse(message.content.toString())
        if (typeof job !== 'string' || !Object.hasOwn(jobs, job)) {
            console.error('Job desconhecido:', job)
            channel.nack(message, false, false)
            return
        }

        try {
            await jobs[job](payload)
            channel.ack(message)
            console.log(`Job executado: ${job}`)
        } catch (error) {
            const isRetrying = !message.fields.redelivered
            console.error(`Falha no Job ${job}, reenfileirar: ${isRetrying}`, error)
            channel.nack(message, false, isRetrying)
        }
    } catch (error) {
        console.error('Mensagem inválida:', error)
        channel.nack(message, false, false)
    }
}, { noAck: false, manualAck: true })
