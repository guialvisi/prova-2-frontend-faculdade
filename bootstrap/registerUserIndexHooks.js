import UserModel from '../app/Models/UserModel.js'
import SyncElasticJob from '../app/Jobs/SyncElasticJob.js'

export default function registerUserIndexHooks() {
    let pending = Promise.resolve()

    function enqueue(userId) {
        pending = pending.then(async () => {
            try {
                await SyncElasticJob.dispatch('sync-elastic', { userId }, { persistent: true })
                console.log(`SyncElasticJob enfileirado para usuário ${userId}`)
            } catch (error) {
                console.error(`Falha ao enfileirar usuário ${userId}:`, error.message)
            }
        })
    }

    function afterWrite(user, options) {
        if (options.transaction) {
            options.transaction.afterCommit(() => enqueue(user.id))
            return
        }
        enqueue(user.id)
    }

    UserModel.addHook('afterCreate', 'index-created-user', afterWrite)
    UserModel.addHook('afterUpdate', 'index-updated-user', (user, options) => {
        if (user.changed('name') || user.changed('email')) afterWrite(user, options)
    })
    UserModel.addHook('afterDestroy', 'remove-deleted-user', afterWrite)
}
