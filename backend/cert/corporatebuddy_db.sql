-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 14, 2026 at 07:39 PM
-- Server version: 10.11.19-MariaDB
-- PHP Version: 8.3.37

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `corporatebuddy_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `compliance_records`
--

CREATE TABLE `compliance_records` (
  `id` int(11) NOT NULL,
  `client_id` int(11) NOT NULL,
  `business_name` varchar(150) NOT NULL,
  `obligation` varchar(200) NOT NULL,
  `due_date` varchar(80) DEFAULT NULL,
  `status` enum('Green - Current','Yellow - Review due','Red - Attention required','Grey - Unverified') DEFAULT 'Grey - Unverified',
  `verification_state` enum('Verified by QCS','Client-Declared (Unverified)') DEFAULT 'Client-Declared (Unverified)',
  `note` text DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `compliance_records`
--

INSERT INTO `compliance_records` (`id`, `client_id`, `business_name`, `obligation`, `due_date`, `status`, `verification_state`, `note`, `updated_at`) VALUES
(1, 1, 'didi\'s Enterprise', 'CAC Annual Returns Filing', '30 June 2026', 'Green - Current', 'Verified by QCS', 'Verified current by QCS Consultant.', '2026-12-03 13:10:39'),
(2, 1, 'didi\'s Enterprise', 'FIRS TIN & VAT Registration', 'Monthly (21st)', 'Green - Current', 'Verified by QCS', 'Verified current by QCS Consultant.', '2026-12-03 14:19:42'),
(3, 1, 'didi\'s Enterprise', 'EFCC SCUML Compliance Check', 'Pending Verification', 'Green - Current', 'Verified by QCS', 'Verified current by QCS Consultant.', '2026-12-03 14:19:48');

-- --------------------------------------------------------

--
-- Table structure for table `consultations`
--

CREATE TABLE `consultations` (
  `id` int(11) NOT NULL,
  `booking_reference` varchar(50) NOT NULL,
  `client_id` int(11) DEFAULT NULL,
  `client_name` varchar(150) NOT NULL,
  `client_email` varchar(150) NOT NULL,
  `client_phone` varchar(40) NOT NULL,
  `business_name` varchar(150) DEFAULT NULL,
  `business_type` varchar(100) DEFAULT NULL,
  `category` varchar(150) NOT NULL,
  `meeting_format` varchar(100) NOT NULL,
  `slot_date` varchar(40) NOT NULL,
  `slot_time` varchar(40) NOT NULL,
  `fee` decimal(12,2) DEFAULT 0.00,
  `notes` text DEFAULT NULL,
  `status` enum('Confirmed','Completed','Rescheduled','Cancelled') DEFAULT 'Confirmed',
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `consultations`
--

INSERT INTO `consultations` (`id`, `booking_reference`, `client_id`, `client_name`, `client_email`, `client_phone`, `business_name`, `business_type`, `category`, `meeting_format`, `slot_date`, `slot_time`, `fee`, `notes`, `status`, `created_at`) VALUES
(1, 'QCS-322513', 2, 'Uchedu Chidimma Esther, SICBC', 'leadconsult@gmail.com', '090487167156', 'Queen Ads', 'Limited Liability Company (LLC)', 'FIRS / LIRS Tax Registration, TCC & TaxPro Max Advisory', 'In-Person Office Session', 'Wednesday, 10 Dec 2026', '1:00 PM', 25000.00, 'i need more enlightenment to make better decisions', 'Confirmed', '2026-12-03 13:13:49'),
(2, 'QCS-437369', NULL, 'Uchedu Chidimma Esther', 'ucheduchidimma0@gmail.com', '09048716718', 'Uchedu Chidimma Esther', 'Limited Liability Company (LLC)', 'Free 15-Minute Discovery & Compliance Check', 'Google Meet (Video)', 'Monday, 8 Dec 2026', '10:00 AM', 0.00, 'KL', 'Confirmed', '2026-12-07 11:02:20'),
(3, 'QCS-905686', 1, 'didi', 'cbdidi@gmail.com', '09048716718', 'Uchedu Chidimma Esther', 'Limited Liability Company (LLC)', 'Free 15-Minute Discovery & Compliance Check', 'Google Meet (Video)', 'Monday, 8 Dec 2026', '10:00 AM', 0.00, 'jjkll;\'\'', 'Confirmed', '2026-12-09 10:08:06');

-- --------------------------------------------------------

--
-- Table structure for table `courses`
--

CREATE TABLE `courses` (
  `id` int(11) NOT NULL,
  `title` varchar(200) NOT NULL,
  `category` varchar(100) NOT NULL,
  `instructor_name` varchar(120) NOT NULL,
  `instructor_id` int(11) DEFAULT NULL,
  `price` decimal(10,2) NOT NULL DEFAULT 0.00,
  `description` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `documents`
--

CREATE TABLE `documents` (
  `id` int(11) NOT NULL,
  `client_id` int(11) NOT NULL,
  `doc_name` varchar(200) NOT NULL,
  `category` varchar(100) NOT NULL,
  `issue_date` varchar(40) NOT NULL,
  `expiry_date` varchar(40) DEFAULT 'No Expiry',
  `verified` tinyint(1) DEFAULT 0,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `enrollments`
--

CREATE TABLE `enrollments` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `course_id` int(11) NOT NULL,
  `progress` int(11) DEFAULT 0,
  `enrolled_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `inquiries`
--

CREATE TABLE `inquiries` (
  `id` int(11) NOT NULL,
  `full_name` varchar(150) DEFAULT NULL,
  `email` varchar(150) NOT NULL,
  `subject` varchar(200) NOT NULL,
  `message` text NOT NULL,
  `inquiry_type` enum('contact','support') DEFAULT 'contact',
  `status` enum('Open','Resolved') DEFAULT 'Open',
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `inquiries`
--

INSERT INTO `inquiries` (`id`, `full_name`, `email`, `subject`, `message`, `inquiry_type`, `status`, `created_at`) VALUES
(1, 'didmm', 'ucheduchidimma0@gmail.com', 'help me with free consultation', 'help me with free consultation\n', 'contact', 'Open', '2026-12-03 13:44:33'),
(2, 'didmm', 'ucheduchidimma0@gmail.com', 'help me with free consultation', 'help me with free consultation\n', 'contact', 'Open', '2026-12-03 14:03:50'),
(3, 'didmm', 'ucheduchidimma0@gmail.com', 'help me with free consultation', 'help me with free consultation\n', 'contact', 'Open', '2026-12-03 14:03:51'),
(4, 'Website Visitor', 'eeed@gmail.com', 'Document Vault / Upload Assistance', 'sjbkd', 'support', 'Open', '2026-12-03 14:20:26'),
(5, 'Website Visitor', 'eeed@gmail.com', 'Document Vault / Upload Assistance', 'sjbkd', 'support', 'Open', '2026-12-03 14:20:27'),
(6, 'Website Visitor', 'eeed@gmail.com', 'Document Vault / Upload Assistance', 'sjbkd', 'support', 'Open', '2026-12-03 14:20:27'),
(7, 'Website Visitor', 'eeed@gmail.com', 'Document Vault / Upload Assistance', 'sjbkd', 'support', 'Open', '2026-12-03 14:20:28'),
(8, 'Website Visitor', 'eeed@gmail.com', 'Document Vault / Upload Assistance', 'sjbkd', 'support', 'Open', '2026-12-03 14:20:28'),
(9, 'Website Visitor', 'eeed@gmail.com', 'Document Vault / Upload Assistance', 'sjbkd', 'support', 'Open', '2026-12-03 14:20:28'),
(10, 'Website Visitor', 'eeed@gmail.com', 'Document Vault / Upload Assistance', 'sjbkd', 'support', 'Open', '2026-12-03 14:20:29'),
(11, 'Website Visitor', 'eeed@gmail.com', 'Document Vault / Upload Assistance', 'sjbkd', 'support', 'Open', '2026-12-03 14:20:30'),
(12, 'Website Visitor', 'eeed@gmail.com', 'Document Vault / Upload Assistance', 'sjbkd', 'support', 'Open', '2026-12-03 14:20:30'),
(13, 'Website Visitor', 'eeed@gmail.com', 'Document Vault / Upload Assistance', 'sjbkd', 'support', 'Open', '2026-12-03 14:20:30');

-- --------------------------------------------------------

--
-- Table structure for table `services`
--

CREATE TABLE `services` (
  `id` int(11) NOT NULL,
  `title` varchar(200) NOT NULL,
  `category` varchar(100) NOT NULL,
  `price` decimal(12,2) NOT NULL,
  `duration` varchar(80) DEFAULT NULL,
  `applicability_note` text DEFAULT NULL,
  `description` text DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `service_requests`
--

CREATE TABLE `service_requests` (
  `id` int(11) NOT NULL,
  `reference_number` varchar(50) NOT NULL,
  `client_id` int(11) NOT NULL,
  `service_title` varchar(200) NOT NULL,
  `status` varchar(100) DEFAULT 'Request submitted',
  `latest_update` text DEFAULT NULL,
  `client_action` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `support_messages`
--

CREATE TABLE `support_messages` (
  `id` int(11) NOT NULL,
  `full_name` varchar(120) NOT NULL,
  `email` varchar(120) NOT NULL,
  `subject` varchar(200) NOT NULL,
  `message` text NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(40) DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('client','consultant','admin') DEFAULT 'client',
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `full_name`, `email`, `phone`, `password_hash`, `role`, `created_at`) VALUES
(1, 'didi', 'cbdidi@gmail.com', '09048716717', '$2b$10$bSXKOF4bnE.b0wpaQqEzN.QXK1qD/PRkowkrrV3ZU7r2z.jV8yZPK', 'client', '2026-12-03 12:49:22'),
(2, 'Uchedu Chidimma Esther, SICBC', 'leadconsult@gmail.com', NULL, '$2b$10$2356/TYvHcQFtQJtA.1wa.Zc7kXFSbVEa0d5AxTRoeHnrjzPwN4bq', 'consultant', '2026-12-03 13:10:07'),
(3, 'Chidinma Admin', 'admin@corporatebuddy.ng', NULL, '$2b$10$/kao3c4z5i8UgXzoiFWiFO7IahtIMUat.vh7q9bHprWZLzt9BToO.', 'admin', '2026-12-10 00:53:44');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `compliance_records`
--
ALTER TABLE `compliance_records`
  ADD PRIMARY KEY (`id`),
  ADD KEY `client_id` (`client_id`);

--
-- Indexes for table `consultations`
--
ALTER TABLE `consultations`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `booking_reference` (`booking_reference`);

--
-- Indexes for table `courses`
--
ALTER TABLE `courses`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `documents`
--
ALTER TABLE `documents`
  ADD PRIMARY KEY (`id`),
  ADD KEY `client_id` (`client_id`);

--
-- Indexes for table `enrollments`
--
ALTER TABLE `enrollments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `course_id` (`course_id`);

--
-- Indexes for table `inquiries`
--
ALTER TABLE `inquiries`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `services`
--
ALTER TABLE `services`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `service_requests`
--
ALTER TABLE `service_requests`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `reference_number` (`reference_number`),
  ADD KEY `client_id` (`client_id`);

--
-- Indexes for table `support_messages`
--
ALTER TABLE `support_messages`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `compliance_records`
--
ALTER TABLE `compliance_records`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `consultations`
--
ALTER TABLE `consultations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `courses`
--
ALTER TABLE `courses`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `documents`
--
ALTER TABLE `documents`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `enrollments`
--
ALTER TABLE `enrollments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `inquiries`
--
ALTER TABLE `inquiries`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `services`
--
ALTER TABLE `services`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `service_requests`
--
ALTER TABLE `service_requests`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `support_messages`
--
ALTER TABLE `support_messages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `compliance_records`
--
ALTER TABLE `compliance_records`
  ADD CONSTRAINT `compliance_records_ibfk_1` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `documents`
--
ALTER TABLE `documents`
  ADD CONSTRAINT `documents_ibfk_1` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `enrollments`
--
ALTER TABLE `enrollments`
  ADD CONSTRAINT `enrollments_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `enrollments_ibfk_2` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `service_requests`
--
ALTER TABLE `service_requests`
  ADD CONSTRAINT `service_requests_ibfk_1` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
