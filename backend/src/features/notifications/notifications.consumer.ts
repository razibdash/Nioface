import { logger } from '../../lib/logger.js'
import { TOPICS, type Consumer } from '../events/index.js'

// For now it only says what it saw. The notifications table comes with step 2.
export const notificationsConsumer: Consumer = {
  name: 'notifications',
  topics: [TOPICS.social],
  async handle(event) {
    if (event.type === 'post.liked') logger.info({ postId: event.data.postId, tell: event.data.ownerId }, 'someone liked a post')
  },
}
