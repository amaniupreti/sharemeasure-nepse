CREATE TABLE `recommendationSnapshots` (
	`id` int AUTO_INCREMENT NOT NULL,
	`cacheKey` varchar(64) NOT NULL,
	`generatedAt` timestamp NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`dataSource` varchar(32) NOT NULL,
	`methodology` varchar(255) NOT NULL,
	`recommendationsJson` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `recommendationSnapshots_id` PRIMARY KEY(`id`),
	CONSTRAINT `recommendationSnapshots_cacheKey_unique` UNIQUE(`cacheKey`)
);
