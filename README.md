# Firebase Studio - SensorView Dashboard

This is a Next.js application built in Firebase Studio for monitoring real-time sensor data from an ESP32 or other IoT device.

## Running the Project Locally

To run this application on your own computer, follow these steps:

### 1. Prerequisites

- Make sure you have [Node.js](https://nodejs.org/) (version 18 or later) and npm installed on your machine.
- You have cloned this project's repository from GitHub.

### 2. Install Dependencies

Open your terminal, navigate to the root directory of the project you cloned, and run the following command to install all the necessary packages:

```bash
npm install
```

### 3. Run the Development Server

Once the installation is complete, start the Next.js development server with this command:

```bash
npm run dev
```

This will start the application.

### 4. View Your App

Open your web browser and navigate to [http://localhost:9002](http://localhost:9002). You should now see the SensorView dashboard running.

### 5. (Optional) Run the AI Development Server

This project uses Genkit for AI-powered features (like suggesting alert thresholds). If you want to use these features during local development, you'll need to run the Genkit development server in a separate terminal.

In a new terminal window, navigate to the project's root directory and run:

```bash
npm run genkit:watch
```

This will start the Genkit development server and allow the frontend to communicate with your AI flows.
