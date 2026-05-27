const express = require('express');
const fs = require('fs');
const app = express();

//creates headers for csv file
fs.appendFile(
    "log.csv",
    "Agent,Time,Method,Resource,Version,Status\n",
    (err) => {
        if (err) {
            console.log(err);
        }
    }
);

app.use((req, res, next) => {
// write your logging code here
    const log = `${req.headers["user-agent"]},${new Date().toISOString()},${req.method},${req.url},HTTP/${req.httpVersion},200\n`;
    console.log(log);

    //add new line to log file every time there is a request
    fs.appendFile("log.csv", log, (err) => {
        if (err) {
            console.log(err);
        }
    });
    //done with middlware
    next();
});

app.get('/', (req, res) => {
// write your code to respond "ok" here
    res.status(200).send("ok");
});

app.get('/logs', (req, res) => {
// write your code to return a json object containing the log data here
    fs.readFile("log.csv", "utf8", (err, data) => {

        //if file reading fails, return status code 500 and everything stops
        if (err) {
            return res.status(500).json({ error: "Could not read log file" });
        }

        //turns file into array of rows
        const lines = data.split("\n").filter(line => line.trim() !== "");
        const headers = lines[0].split(",");
        const logs = [];

        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(",");
            const obj = {};
            headers.forEach((h, index) => {
                obj[h] = values[index];
            });

            //stores log entry
            logs.push(obj);
        }

        //return array directly
        res.status(200).json(logs);
    });
});

module.exports = app;
