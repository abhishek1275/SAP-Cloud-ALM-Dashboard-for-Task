namespace cloudalm.db;

entity TaskAnalytics {

    key ID : UUID;

    TaskGUID : String;

    ProjectId          : String;
    ProjectName        : String;

    Title              : String;

    Type               : String;

    Status             : String;
    StatusText         : String;

    Role               : String;

    Processor          : String;

    Priority           : String;

    Workstream         : String;

    ProcessName        : String;

    DueDate            : String;

    Overdue            : String;

    TaskDisplayId      : String;

    Timestamp          : String;
}