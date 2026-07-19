using { cloudalm.db as db } from '../db/schema';

service CloudALMService {

    entity TaskAnalytics
        as projection on db.TaskAnalytics;
}