-- CreateTable
CREATE TABLE `hero_banners` (
    `id` VARCHAR(191) NOT NULL,
    `eyebrow` VARCHAR(150) NULL,
    `title` VARCHAR(255) NOT NULL,
    `highlightText` VARCHAR(150) NULL,
    `backgroundImage` TEXT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
