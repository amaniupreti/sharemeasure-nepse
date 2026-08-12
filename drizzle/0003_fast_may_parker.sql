ALTER TABLE `portfolios` ADD `purchaseDate` timestamp DEFAULT (now()) NOT NULL;--> statement-breakpoint
ALTER TABLE `portfolios` ADD `fees` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `portfolios` ADD `targetPrice` int;--> statement-breakpoint
ALTER TABLE `portfolios` ADD `stopLoss` int;