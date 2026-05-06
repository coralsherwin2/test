-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Apr 30, 2026 at 09:53 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `tip_ams_database`
--

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `category_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `short_code` varchar(20) DEFAULT NULL,
  `status` enum('Active','Inactive') DEFAULT 'Active',
  `description` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`category_id`, `name`, `short_code`, `status`, `description`) VALUES
(1, 'Computer Laboratory Assistant', 'C.L.A', 'Active', NULL),
(2, 'On The Job Trainees', 'OJT', 'Active', NULL),
(3, 'Student Assistance', 'S.A', 'Active', NULL),
(4, 'Senior High School Immersion', 'SHS Immersion', 'Active', NULL),
(5, 'System Administrator', 'ADMIN', 'Active', NULL),
(7, 'Customer Service', 'CS', 'Active', 'Taga entertain ng concerns'),
(9, 'Lab N Shop', 'LS', 'Active', '');

-- --------------------------------------------------------

--
-- Table structure for table `roles`
--

CREATE TABLE `roles` (
  `role_id` int(11) NOT NULL,
  `role_name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `roles`
--

INSERT INTO `roles` (`role_id`, `role_name`) VALUES
(1, 'Admin'),
(2, 'Employee'),
(3, 'User');

-- --------------------------------------------------------

--
-- Table structure for table `schedule`
--

CREATE TABLE `schedule` (
  `schedule_id` int(11) NOT NULL,
  `shift_name` varchar(100) DEFAULT NULL,
  `time_in` time DEFAULT NULL,
  `time_out` time DEFAULT NULL,
  `break_start` time DEFAULT NULL,
  `break_end` time DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `schedule`
--

INSERT INTO `schedule` (`schedule_id`, `shift_name`, `time_in`, `time_out`, `break_start`, `break_end`) VALUES
(1, 'Shift: Vince', '08:00:00', '17:00:00', NULL, NULL),
(2, 'Shift: Troy', '08:00:00', '17:00:00', NULL, NULL),
(3, 'Shift: Renzcy', '08:00:00', '17:00:00', NULL, NULL),
(4, 'Shift: Jacob', '09:00:00', '21:00:00', NULL, NULL),
(5, 'Shift: Young', '08:00:00', '17:00:00', NULL, NULL),
(6, 'Shift: shrek', '08:00:00', '17:00:00', NULL, NULL),
(7, 'Shift: shrek', '08:00:00', '17:00:00', NULL, NULL),
(8, 'Shift: shrek', '08:00:00', '17:00:00', NULL, NULL),
(9, 'Shift: Allen', '08:00:00', '17:00:00', NULL, NULL),
(10, 'Shift: L.A', '08:00:00', '17:00:00', NULL, NULL),
(11, 'Shift: joef', '07:00:00', '17:00:00', NULL, NULL),
(12, 'Shift: Ace', '08:00:00', '17:00:00', NULL, NULL),
(13, 'Shift: Jan Jacob', '09:00:00', '18:00:00', NULL, NULL),
(14, 'Shift: Jan Jacob', '09:00:00', '18:00:00', NULL, NULL),
(15, 'Shift: Jan Jacob', '09:00:00', '18:00:00', NULL, NULL),
(16, 'Shift: Vince', '09:00:00', '18:00:00', NULL, NULL),
(17, 'Shift: Sherwin', '07:00:00', '16:00:00', NULL, NULL),
(18, 'Shift: ADMIN', '08:00:00', '17:00:00', NULL, NULL),
(19, 'Shift: Renzcy', '07:00:00', '16:00:00', NULL, NULL),
(20, 'Shift: Vince ', '08:00:00', '17:00:00', NULL, NULL),
(21, 'Shift: Jacob', '07:00:00', '16:00:00', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `time_logs`
--

CREATE TABLE `time_logs` (
  `log_id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `log_date` date NOT NULL,
  `time_in` datetime DEFAULT NULL,
  `time_out` datetime DEFAULT NULL,
  `break_start` datetime DEFAULT NULL,
  `break_end` datetime DEFAULT NULL,
  `status` enum('On-time','Late','Absent','Holiday','Half-day AM','Half-day PM','Overtime','Undertime') DEFAULT 'On-time',
  `admin_verified` tinyint(1) DEFAULT 0,
  `status_remarks` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `time_logs`
--

INSERT INTO `time_logs` (`log_id`, `user_id`, `log_date`, `time_in`, `time_out`, `break_start`, `break_end`, `status`, `admin_verified`, `status_remarks`) VALUES
(32, 21, '2026-04-30', '2026-04-30 08:42:02', '2026-04-30 08:42:12', '2026-04-30 08:42:05', '2026-04-30 08:42:09', 'Late', 0, NULL),
(33, 22, '2026-04-30', '2026-04-30 08:43:07', '2026-04-30 08:43:12', NULL, NULL, 'Late', 0, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `first_name` varchar(100) DEFAULT NULL,
  `middle_name` varchar(100) DEFAULT NULL,
  `last_name` varchar(100) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `profile_pic` varchar(255) DEFAULT NULL,
  `role_id` int(11) DEFAULT NULL,
  `category_id` int(11) DEFAULT NULL,
  `schedule_id` int(11) DEFAULT NULL,
  `deployment` varchar(100) DEFAULT NULL,
  `status` enum('Active','Inactive') DEFAULT 'Active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `total_required_hours` int(11) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`user_id`, `username`, `password_hash`, `first_name`, `middle_name`, `last_name`, `email`, `profile_pic`, `role_id`, `category_id`, `schedule_id`, `deployment`, `status`, `created_at`, `total_required_hours`) VALUES
(3, 'QC-ADMIN-BLDG5', '$2a$12$u7wKMc5snlDj5HIxPrBDLOqDmCkDg37onRwEa0KvHHD/xrKGtgbcy', 'QC-ADMIN-BLDG5', NULL, '', 'ado.creamy@system.com', 'avatar_1777365141419', 1, 5, NULL, 'BLDG 5 ITSO', 'Active', '2026-04-20 03:26:51', 0),
(20, 'QCADMIN3', '$2a$12$u7wKMc5snlDj5HIxPrBDLOqDmCkDg37onRwEa0KvHHD/xrKGtgbcy', 'ADMIN', '', 'BLDG3', 'QCADMIN3@tip.edu.ph', NULL, 1, 5, 18, 'BLDG 3 ITSO', 'Active', '2026-04-29 23:30:06', 0),
(21, '2212093', '$2b$10$4E4UECKM3tgDvl1Ya3gpxOzpu05N1tIjP272m3y96nNh2sCiUeNIW', 'Renzcy', '', 'Radam', '2212093@tip.edu.ph', 'avatar_1777509700188.jpeg', 3, 2, 19, 'BLDG 3 ITSO', 'Active', '2026-04-30 00:35:46', 497),
(22, '2212094', '$2b$10$K0GB2rOIDAImtS3Dk1a07OFdk/L1vYbJEXRDHzHS9XB/i4059Cam6', 'Vince ', '', 'Jocson', '2212094@tip.edu.ph', 'avatar_1777509780746.jpeg', 2, 1, 20, 'BLDG 5 ITSO', 'Active', '2026-04-30 00:36:29', 0),
(23, '2212095', '$2b$10$sqEoac8BeWHhMK8YEOyXQOCcOhtkmjn1HGbQQfMd2rmA5B8Er0usu', '2212095', '', '', '2212095@tip.edu.ph', 'avatar_1777509827877.jpg', 1, 5, 21, 'BLDG 5 ITSO', 'Active', '2026-04-30 00:41:05', 0);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`category_id`);

--
-- Indexes for table `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`role_id`),
  ADD UNIQUE KEY `role_name` (`role_name`);

--
-- Indexes for table `schedule`
--
ALTER TABLE `schedule`
  ADD PRIMARY KEY (`schedule_id`);

--
-- Indexes for table `time_logs`
--
ALTER TABLE `time_logs`
  ADD PRIMARY KEY (`log_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `role_id` (`role_id`),
  ADD KEY `category_id` (`category_id`),
  ADD KEY `schedule_id` (`schedule_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `category_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `roles`
--
ALTER TABLE `roles`
  MODIFY `role_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `schedule`
--
ALTER TABLE `schedule`
  MODIFY `schedule_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT for table `time_logs`
--
ALTER TABLE `time_logs`
  MODIFY `log_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=34;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=24;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `time_logs`
--
ALTER TABLE `time_logs`
  ADD CONSTRAINT `time_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`);

--
-- Constraints for table `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `users_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`role_id`),
  ADD CONSTRAINT `users_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `categories` (`category_id`),
  ADD CONSTRAINT `users_ibfk_3` FOREIGN KEY (`schedule_id`) REFERENCES `schedule` (`schedule_id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
