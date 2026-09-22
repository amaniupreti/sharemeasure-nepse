CREATE TABLE `priceHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`stockId` int NOT NULL,
	`date` timestamp NOT NULL,
	`open` int NOT NULL,
	`high` int NOT NULL,
	`low` int NOT NULL,
	`close` int NOT NULL,
	`volume` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `priceHistory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `signals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`stockId` int NOT NULL,
	`date` timestamp NOT NULL,
	`rsiValue` int,
	`rsiSignal` varchar(10),
	`macdValue` int,
	`macdSignalValue` int,
	`macdHistogram` int,
	`macdSignal` varchar(10),
	`bbUpperBand` int,
	`bbMiddleBand` int,
	`bbLowerBand` int,
	`bbSignal` varchar(10),
	`consensusSignal` varchar(20),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `signals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `stocks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`securityId` int NOT NULL,
	`symbol` varchar(20) NOT NULL,
	`companyName` text NOT NULL,
	`sectorName` varchar(100),
	`lastPrice` int,
	`percentageChange` int,
	`volume` int,
	`turnover` int,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `stocks_id` PRIMARY KEY(`id`),
	CONSTRAINT `stocks_securityId_unique` UNIQUE(`securityId`),
	CONSTRAINT `stocks_symbol_unique` UNIQUE(`symbol`)
);
