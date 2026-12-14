import { recordJobDispatch } from './JobDispatchMetrics.js'
import { connect } from 'amqplib'

export async function createChatBus(onPacket) {
    const connection = await connect({
        protocol: 'amqp',
        hostname: process.env.RABBITMQ_HOST,
        port: Number(process.env.RABBITMQ_PORT ?? 5672),
        username: process.env.RABBITMQ_USER,
        password: process.env.RABBITMQ_PASSWORD,
    })
    connection.on('error', (error) => console.error('RabbitMQ chat:', error.message))
    connection.on('close', () => process.exit(1))

    const channel = await connection.createConfirmChannel()
    const exchange = 'chat-events'
    await channel.assertExchange(exchange, 'fanout', { durable: true })
    const { queue } = await channel.assertQueue('', { exclusive: true, autoDelete: true })
    await channel.bindQueue(queue, exchange, '')
    await channel.consume(queue, (message) => {
        if (!message) return
        try {
            onPacket(JSON.parse(message.content.toString()))
            channel.ack(message)
        } catch (error) {
            console.error('Evento do chat inválido:', error.message)
            channel.nack(message, false, false)
        }
    })
    await channel.assertQueue('save-message', { durable: true })

    const publish = (packet) => new Promise((resolve, reject) => {
        channel.publish(exchange, '', Buffer.from(JSON.stringify(packet)), {},
            (error) => error ? reject(error) : resolve())
    })

    const enqueueMessage = (payload) => new Promise((resolve, reject) => {
        const body = JSON.stringify({ job: 'SaveMessageJob', payload })
        channel.sendToQueue('save-message', Buffer.from(body), { persistent: true },
            (error) => error ? reject(error) : resolve())
    })

    console.log(`Chat inscrito em ${exchange} pela fila ${queue}`)
    async function saveMessage(payload) {
        await enqueueMessage(payload)
        await recordJobDispatch('SaveMessageJob')
    }

    return { publish, saveMessage }
}
