ALTER TABLE `sip_requests` ADD `open_key` text;--> statement-breakpoint
CREATE UNIQUE INDEX `sip_requests_open_idx` ON `sip_requests` (`open_key`);