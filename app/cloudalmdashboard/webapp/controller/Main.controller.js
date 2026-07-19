sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/export/Spreadsheet"
], (Controller, JSONModel, Filter, FilterOperator, Spreadsheet) => {
    "use strict";

    return Controller.extend("com.demo.cloudalmdashboard.controller.Main", {

        onInit() {

            this._loadData();

        },

        onAfterRendering() {

            const oSplitter = this.byId("mainSplitter");

            if (oSplitter) {

                const aContentAreas = oSplitter.getContentAreas();

                if (aContentAreas.length === 2) {

                    // Left panel - 30%
                    aContentAreas[0].getLayoutData().setSize("30%");

                    // Right panel - 70%
                    aContentAreas[1].getLayoutData().setSize("70%");
                }
            }

        },

        async _loadData() {

            const oModel =
                this.getOwnerComponent().getModel();

            const oBinding =
                oModel.bindList("/TaskAnalytics");

            const aContexts =
                await oBinding.requestContexts(0, 5000);

            const aTasks =
                aContexts.map(
                    oContext => oContext.getObject()
                );

            console.log("Loaded records:", aTasks.length);


            this._allTasks = aTasks;

            this.getView().setModel(
                new JSONModel({
                    tasks: aTasks
                }),
                "local"
            );

            this._buildKPIs(aTasks);
            this._buildChart(aTasks);
            this._buildFilters(aTasks);

        },

        _buildKPIs(aTasks) {

            const oKPI = {

                taskCount:
                    aTasks.length,

                openCount:
                    aTasks.filter(
                        x => x.StatusText === "Open"
                    ).length,

                completedCount:
                    aTasks.filter(
                        x => x.StatusText === "Completed"
                    ).length,

                overdueCount:
                    aTasks.filter(
                        x => x.Overdue === "True"
                    ).length

            };

            this.getView().setModel(
                new JSONModel(oKPI),
                "dashboard"
            );

        },

        _buildChart(aTasks) {

            const mCounts = {};

            aTasks.forEach(task => {

                const ws =
                    task.Workstream || "Unknown";

                mCounts[ws] =
                    (mCounts[ws] || 0) + 1;

            });

            const aChartData =
                Object.keys(mCounts)
                    .map(key => ({
                        Workstream: key,
                        Count: mCounts[key]
                    }));

            this.getView().setModel(
                new JSONModel({
                    data: aChartData
                }),
                "chart"
            );

        },

        _buildFilters(aTasks) {

            const unique = field =>
                [...new Set(
                    aTasks
                        .map(x => x[field])
                        .filter(Boolean)
                )];

            this.getView().setModel(
                new JSONModel({

                    projects:
                        unique("ProjectName")
                            .map(x => ({
                                key: x,
                                text: x
                            })),

                    workstreams:
                        unique("Workstream")
                            .map(x => ({
                                key: x,
                                text: x
                            })),

                    statuses:
                        unique("StatusText")
                            .map(x => ({
                                key: x,
                                text: x
                            })),

                    priorities:
                        unique("Priority")
                            .map(x => ({
                                key: x,
                                text: x
                            })),

                    roles:
                        unique("Role")
                            .map(x => ({
                                key: x,
                                text: x
                            })),

                    types:
                        unique("Type")
                            .map(x => ({
                                key: x,
                                text: x
                            })),

                }),
                "filter"
            );

        },

        onApplyFilters() {

            let aFiltered =
                [...this._allTasks];

            const project =
                this.byId("projectFilter")
                    .getSelectedKey();

            const workstream =
                this.byId("workstreamFilter")
                    .getSelectedKey();

            const status =
                this.byId("statusFilter")
                    .getSelectedKey();

            const priority =
                this.byId("priorityFilter")
                    .getSelectedKey();

            const role =
                this.byId("roleFilter")
                    .getSelectedKey();

            const type =
                this.byId("typeFilter")
                    .getSelectedKey();

            const search =
                this.byId("searchTask")
                    .getValue();

            if (project) {
                aFiltered =
                    aFiltered.filter(
                        x => x.ProjectName === project
                    );
            }

            if (workstream) {
                aFiltered =
                    aFiltered.filter(
                        x => x.Workstream === workstream
                    );
            }

            if (status) {
                aFiltered =
                    aFiltered.filter(
                        x => x.StatusText === status
                    );
            }

            if (priority) {
                aFiltered =
                    aFiltered.filter(
                        x => x.Priority === priority
                    );
            }

            if (role) {
                aFiltered =
                    aFiltered.filter(
                        x => x.Role === role
                    );
            }

            if (type) {
                aFiltered =
                    aFiltered.filter(
                        x => x.Type === type
                    );
            }

            if (search) {

                const s =
                    search.toLowerCase();

                aFiltered =
                    aFiltered.filter(
                        x =>
                            (x.Title || "")
                                .toLowerCase()
                                .includes(s) ||
                            (x.TaskDisplayId || "")
                                .toLowerCase()
                                .includes(s)
                    );
            }

            this.getView()
                .getModel("local")
                .setProperty(
                    "/tasks",
                    aFiltered
                );

            this._buildKPIs(aFiltered);
            this._buildChart(aFiltered);

        },

        onResetFilters() {

            this.byId("projectFilter")
                .setSelectedKey("");

            this.byId("workstreamFilter")
                .setSelectedKey("");

            this.byId("statusFilter")
                .setSelectedKey("");

            this.byId("priorityFilter")
                .setSelectedKey("");

            this.byId("roleFilter")
                .setSelectedKey("");

            this.byId("typeFilter")
                .setSelectedKey("");

            this.byId("searchTask")
                .setValue("");

            this.getView()
                .getModel("local")
                .setProperty(
                    "/tasks",
                    this._allTasks
                );

            this._buildKPIs(
                this._allTasks
            );

            this._buildChart(
                this._allTasks
            );

        },

        onExportExcel() {

            const aData =
                this.getView()
                    .getModel("local")
                    .getProperty("/tasks");

            const sDate = new Date()
                .toISOString()
                .substring(0, 10);

            const aColumns = [

                {
                    label: "Task ID",
                    property: "TaskDisplayId",
                    type: "String"
                },

                {
                    label: "Title",
                    property: "Title",
                    type: "String"
                },

                {
                    label: "Project",
                    property: "ProjectName",
                    type: "String"
                },

                {
                    label: "Type",
                    property: "Type",
                    type: "String"
                },

                {
                    label: "Workstream",
                    property: "Workstream",
                    type: "String"
                },

                {
                    label: "Role",
                    property: "Role",
                    type: "String"
                },

                {
                    label: "Priority",
                    property: "Priority",
                    type: "String"
                },

                {
                    label: "Status",
                    property: "StatusText",
                    type: "String"
                },

                {
                    label: "Due Date",
                    property: "DueDate",
                    type: "String"
                },

                {
                    label: "Processor",
                    property: "Processor",
                    type: "String"
                },

                {
                    label: "Project ID",
                    property: "ProjectId",
                    type: "String"
                }

            ];

            const oSettings = {

                workbook: {

                    columns: aColumns

                },

                dataSource: aData,

                fileName: "Cloud_ALM_Task_Details_" + sDate + ".xlsx"

            };

            const oSpreadsheet =
                new Spreadsheet(oSettings);

            oSpreadsheet.build()
                .finally(function () {

                    oSpreadsheet.destroy();

                });

        }



    });
});