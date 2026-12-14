import UserModel from '../Models/UserModel.js'
import SyncElasticJob from '../Jobs/SyncElasticJob.js'

export default {
    name: 'reindex',
    description: 'Enfileira a indexação dos usuários',

    async handle() {
        try {
            const users = await UserModel.findAll({ attributes: ['id'], order: [['id', 'ASC']] })
            for (const { id } of users) {
                await SyncElasticJob.dispatch('sync-elastic', { userId: id })
            }
            console.log(`${users.length} usuários enviados para a fila sync-elastic.`)
        } finally {
            await UserModel.sequelize.close()
        }
    },
}
