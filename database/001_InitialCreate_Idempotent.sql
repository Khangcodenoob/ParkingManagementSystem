/*
  ParkingManagement - SQL Server schema and seed data.
  Source: EF Core migration 20260501181455_InitialCreate (same as dotnet ef migrations script --idempotent).
  Usage: run in SSMS or sqlcmd against the target database (create empty DB first if needed).
  This script is idempotent: safe to re-run if the migration row is not yet in __EFMigrationsHistory.
*/
CREATE DATABASE ParkingManagementDb;
GO

USE ParkingManagementDb;
GO 

IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE TABLE [Roles] (
        [Id] int NOT NULL IDENTITY,
        [Name] nvarchar(50) NOT NULL,
        [Description] nvarchar(max) NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_Roles] PRIMARY KEY ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE TABLE [VehicleTypes] (
        [Id] int NOT NULL IDENTITY,
        [Name] nvarchar(50) NOT NULL,
        [Category] nvarchar(max) NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_VehicleTypes] PRIMARY KEY ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE TABLE [Users] (
        [Id] int NOT NULL IDENTITY,
        [Username] nvarchar(50) NOT NULL,
        [PasswordHash] nvarchar(max) NOT NULL,
        [FullName] nvarchar(100) NOT NULL,
        [Email] nvarchar(100) NOT NULL,
        [PhoneNumber] nvarchar(15) NOT NULL,
        [IsActive] bit NOT NULL,
        [RoleId] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_Users] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_Users_Roles_RoleId] FOREIGN KEY ([RoleId]) REFERENCES [Roles] ([Id]) ON DELETE NO ACTION
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE TABLE [PriceRules] (
        [Id] int NOT NULL IDENTITY,
        [Name] nvarchar(100) NOT NULL,
        [PricingType] nvarchar(max) NOT NULL,
        [Price] decimal(18,2) NOT NULL,
        [IsActive] bit NOT NULL,
        [VehicleTypeId] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_PriceRules] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_PriceRules_VehicleTypes_VehicleTypeId] FOREIGN KEY ([VehicleTypeId]) REFERENCES [VehicleTypes] ([Id]) ON DELETE NO ACTION
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE TABLE [Vehicles] (
        [Id] int NOT NULL IDENTITY,
        [LicensePlate] nvarchar(20) NOT NULL,
        [OwnerName] nvarchar(100) NOT NULL,
        [OwnerPhone] nvarchar(15) NOT NULL,
        [Color] nvarchar(30) NULL,
        [Brand] nvarchar(50) NULL,
        [IsActive] bit NOT NULL,
        [VehicleTypeId] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_Vehicles] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_Vehicles_VehicleTypes_VehicleTypeId] FOREIGN KEY ([VehicleTypeId]) REFERENCES [VehicleTypes] ([Id]) ON DELETE NO ACTION
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE TABLE [EntryExitLogs] (
        [Id] int NOT NULL IDENTITY,
        [EntityType] nvarchar(20) NOT NULL,
        [EntityId] int NOT NULL,
        [Action] nvarchar(20) NOT NULL,
        [Timestamp] datetime2 NOT NULL,
        [Description] nvarchar(500) NULL,
        [PerformedByUserId] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_EntryExitLogs] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_EntryExitLogs_Users_PerformedByUserId] FOREIGN KEY ([PerformedByUserId]) REFERENCES [Users] ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE TABLE [Visitors] (
        [Id] int NOT NULL IDENTITY,
        [FullName] nvarchar(100) NOT NULL,
        [PhoneNumber] nvarchar(15) NOT NULL,
        [IdCardNumber] nvarchar(20) NOT NULL,
        [Purpose] nvarchar(200) NOT NULL,
        [CheckInTime] datetime2 NOT NULL,
        [CheckOutTime] datetime2 NULL,
        [Status] nvarchar(max) NOT NULL,
        [Note] nvarchar(max) NULL,
        [RegisteredByUserId] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_Visitors] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_Visitors_Users_RegisteredByUserId] FOREIGN KEY ([RegisteredByUserId]) REFERENCES [Users] ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE TABLE [ParkingTickets] (
        [Id] int NOT NULL IDENTITY,
        [TicketCode] nvarchar(20) NOT NULL,
        [CheckInTime] datetime2 NOT NULL,
        [CheckOutTime] datetime2 NULL,
        [Fee] decimal(18,2) NULL,
        [Status] nvarchar(max) NOT NULL,
        [Note] nvarchar(max) NULL,
        [VehicleId] int NOT NULL,
        [CheckedInByUserId] int NOT NULL,
        [CheckedOutByUserId] int NULL,
        [PriceRuleId] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_ParkingTickets] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_ParkingTickets_PriceRules_PriceRuleId] FOREIGN KEY ([PriceRuleId]) REFERENCES [PriceRules] ([Id]) ON DELETE NO ACTION,
        CONSTRAINT [FK_ParkingTickets_Users_CheckedInByUserId] FOREIGN KEY ([CheckedInByUserId]) REFERENCES [Users] ([Id]),
        CONSTRAINT [FK_ParkingTickets_Users_CheckedOutByUserId] FOREIGN KEY ([CheckedOutByUserId]) REFERENCES [Users] ([Id]),
        CONSTRAINT [FK_ParkingTickets_Vehicles_VehicleId] FOREIGN KEY ([VehicleId]) REFERENCES [Vehicles] ([Id]) ON DELETE NO ACTION
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE TABLE [Payments] (
        [Id] int NOT NULL IDENTITY,
        [Amount] decimal(18,2) NOT NULL,
        [PaidAt] datetime2 NOT NULL,
        [PaymentMethod] nvarchar(50) NOT NULL,
        [TransactionCode] nvarchar(100) NULL,
        [ParkingTicketId] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_Payments] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_Payments_ParkingTickets_ParkingTicketId] FOREIGN KEY ([ParkingTicketId]) REFERENCES [ParkingTickets] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CreatedAt', N'Description', N'Name', N'UpdatedAt') AND [object_id] = OBJECT_ID(N'[Roles]'))
        SET IDENTITY_INSERT [Roles] ON;
    EXEC(N'INSERT INTO [Roles] ([Id], [CreatedAt], [Description], [Name], [UpdatedAt])
    VALUES (1, ''2024-01-01T00:00:00.0000000'', N''Quản trị viên'', N''Admin'', NULL),
    (2, ''2024-01-01T00:00:00.0000000'', N''Nhân viên bảo vệ'', N''Staff'', NULL)');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CreatedAt', N'Description', N'Name', N'UpdatedAt') AND [object_id] = OBJECT_ID(N'[Roles]'))
        SET IDENTITY_INSERT [Roles] OFF;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Category', N'CreatedAt', N'Name', N'UpdatedAt') AND [object_id] = OBJECT_ID(N'[VehicleTypes]'))
        SET IDENTITY_INSERT [VehicleTypes] ON;
    EXEC(N'INSERT INTO [VehicleTypes] ([Id], [Category], [CreatedAt], [Name], [UpdatedAt])
    VALUES (1, N''Motorcycle'', ''2024-01-01T00:00:00.0000000'', N''Xe Máy'', NULL),
    (2, N''Car'', ''2024-01-01T00:00:00.0000000'', N''Ô Tô'', NULL),
    (3, N''Bicycle'', ''2024-01-01T00:00:00.0000000'', N''Xe Đạp'', NULL)');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Category', N'CreatedAt', N'Name', N'UpdatedAt') AND [object_id] = OBJECT_ID(N'[VehicleTypes]'))
        SET IDENTITY_INSERT [VehicleTypes] OFF;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CreatedAt', N'IsActive', N'Name', N'Price', N'PricingType', N'UpdatedAt', N'VehicleTypeId') AND [object_id] = OBJECT_ID(N'[PriceRules]'))
        SET IDENTITY_INSERT [PriceRules] ON;
    EXEC(N'INSERT INTO [PriceRules] ([Id], [CreatedAt], [IsActive], [Name], [Price], [PricingType], [UpdatedAt], [VehicleTypeId])
    VALUES (1, ''2024-01-01T00:00:00.0000000'', CAST(1 AS bit), N''Xe Máy - Theo Lượt'', 5000.0, N''PerEntry'', NULL, 1),
    (2, ''2024-01-01T00:00:00.0000000'', CAST(1 AS bit), N''Xe Máy - Theo Giờ'', 3000.0, N''PerHour'', NULL, 1),
    (3, ''2024-01-01T00:00:00.0000000'', CAST(1 AS bit), N''Ô Tô - Theo Lượt'', 20000.0, N''PerEntry'', NULL, 2),
    (4, ''2024-01-01T00:00:00.0000000'', CAST(1 AS bit), N''Ô Tô - Theo Giờ'', 10000.0, N''PerHour'', NULL, 2),
    (5, ''2024-01-01T00:00:00.0000000'', CAST(1 AS bit), N''Xe Đạp - Miễn Phí'', 0.0, N''PerEntry'', NULL, 3)');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CreatedAt', N'IsActive', N'Name', N'Price', N'PricingType', N'UpdatedAt', N'VehicleTypeId') AND [object_id] = OBJECT_ID(N'[PriceRules]'))
        SET IDENTITY_INSERT [PriceRules] OFF;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CreatedAt', N'Email', N'FullName', N'IsActive', N'PasswordHash', N'PhoneNumber', N'RoleId', N'UpdatedAt', N'Username') AND [object_id] = OBJECT_ID(N'[Users]'))
        SET IDENTITY_INSERT [Users] ON;
    EXEC(N'INSERT INTO [Users] ([Id], [CreatedAt], [Email], [FullName], [IsActive], [PasswordHash], [PhoneNumber], [RoleId], [UpdatedAt], [Username])
    VALUES (1, ''2024-01-01T00:00:00.0000000'', N''admin@parking.com'', N''Quản Trị Viên'', CAST(1 AS bit), N''$2a$11$8q.zHJMGrWpPfJMcJlVxAOmZnkVD6hVnHpbf8XZrV1v8u1b8G4Dby'', N''0900000001'', 1, NULL, N''admin''),
    (2, ''2024-01-01T00:00:00.0000000'', N''staff@parking.com'', N''Nhân Viên Bảo Vệ'', CAST(1 AS bit), N''$2a$11$K7aR4sMLqPi7xJjAbbJlZOFYLdL9JMCaQ4VsPhAf3Rj3CYgMFJ4kO'', N''0900000002'', 2, NULL, N''staff01'')');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CreatedAt', N'Email', N'FullName', N'IsActive', N'PasswordHash', N'PhoneNumber', N'RoleId', N'UpdatedAt', N'Username') AND [object_id] = OBJECT_ID(N'[Users]'))
        SET IDENTITY_INSERT [Users] OFF;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_EntryExitLogs_PerformedByUserId] ON [EntryExitLogs] ([PerformedByUserId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_ParkingTickets_CheckedInByUserId] ON [ParkingTickets] ([CheckedInByUserId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_ParkingTickets_CheckedOutByUserId] ON [ParkingTickets] ([CheckedOutByUserId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_ParkingTickets_PriceRuleId] ON [ParkingTickets] ([PriceRuleId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_ParkingTickets_TicketCode] ON [ParkingTickets] ([TicketCode]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_ParkingTickets_VehicleId] ON [ParkingTickets] ([VehicleId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_Payments_ParkingTicketId] ON [Payments] ([ParkingTicketId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_PriceRules_VehicleTypeId] ON [PriceRules] ([VehicleTypeId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_Roles_Name] ON [Roles] ([Name]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Users_RoleId] ON [Users] ([RoleId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_Users_Username] ON [Users] ([Username]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_Vehicles_LicensePlate] ON [Vehicles] ([LicensePlate]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Vehicles_VehicleTypeId] ON [Vehicles] ([VehicleTypeId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Visitors_RegisteredByUserId] ON [Visitors] ([RegisteredByUserId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260501181455_InitialCreate'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20260501181455_InitialCreate', N'8.0.0');
END;
GO

COMMIT;
GO

