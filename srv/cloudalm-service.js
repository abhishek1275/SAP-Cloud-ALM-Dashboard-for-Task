const cds = require('@sap/cds');

module.exports = cds.service.impl(async function () {

    const remoteService =
        await cds.connect.to('sap_cloudalm_test_api');

    this.on('READ', 'TaskAnalytics', async () => {

        const response =
            await remoteService.send({
                method: 'POST',
                path: '/calm-analytics/v1/analytics/providers/data',
                data: {
                    format: "table",
                    tableType: "raw",
                    timeRange: {
                        semantic: "L30D"
                    },
                    queries: [{
                        name: "tasks",
                        provider: "DP_TASKS",
                        version: "v1"
                    }]
                }
            });

        const result = response?.[0];

        return result.rows.map(row => ({

            Timestamp     : row[0],

            ProjectId     : row[1],

            Title         : row[2],

            TaskGUID      : row[3],

            ProjectName   : row[4],

            Type          : row[7],

            Status        : row[8],

            StatusText    : row[6],

            DueDate       : row[10],

            Role          : row[12],

            Processor     : row[14],

            Priority      : row[15],

            Workstream    : row[19],

            ProcessName   : row[20],

            Overdue       : row[25],

            TaskDisplayId : row[27]

        }));
    });

});