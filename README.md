MediTrack – Hospital Management System

Project Overview

MediTrack is a web-based Hospital Management System developed using React and Django. It provides a centralized platform for managing hospital operations, improving administrative efficiency, and organizing patient information.

The system simplifies the management of patients, doctors, appointments, payments, and administrative settings through an intuitive dashboard.

Key Features

Dashboard: Centralized overview of hospital activities.

Patient Management: Register, view, update, and manage patient records.

Doctor Management: Register and manage doctors' information.

Appointment Management: Organize and manage patient appointments.

Payment Management: Record and manage hospital payments.

Administrative Settings: Manage system information and administrative preferences.

Technologies Used

Frontend

React.js

JavaScript

HTML5

CSS3

Backend

Python

Django

Django REST Framework

Database

SQLite

Project Structure

MediTrack/
├── api/
├── backend/
├── config/
├── frontend/
├── manage.py
├── .gitignore
└── README.md

Installation and Setup

1. Clone the Repository

git clone https://github.com/mercishicks/MediTrack-hospital-management.git

2. Navigate to the Project Directory

cd MediTrack-hospital-management

3. Backend Setup

python -m venv venv

Activate the virtual environment on Windows:

venv\Scripts\activate

Install dependencies:

pip install django djangorestframework

Run migrations:

python manage.py migrate

Start the backend server:

python manage.py runserver

4. Frontend Setup

Open another terminal:

cd frontend
npm install
npm run dev

Project Purpose

MediTrack aims to simplify hospital administration by providing an integrated digital platform for organizing essential hospital operations and improving information management.

Developer

Developed as a software development project using modern web technologies.