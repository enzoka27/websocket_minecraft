const {WebSocketServer} = require('ws');
const wss = new WebSocketServer({port: 19131})
let chat_messages = [];
const fs = require('fs');
const axios = require('axios');
const { timeStamp } = require('console');
const { text } = require('stream/consumers');
require('dotenv').config();

function getSafeTimestamp() {
    const now = new Date();

    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();

    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');

    return `${day}-${month}-${year}_${hours}h${minutes}`;
}

wss.on('connection', function(socket){
    const subscribe = {
            header: {
                requestId: 'id-01',
                messagePurpose: 'subscribe',
                version: 1,
                messageType: 'commandRequest'
            },
            body: {
                eventName: 'PlayerMessage'
            }
        }
    socket.send(JSON.stringify(subscribe));
    socket.on('message', function(data){
        const parse = JSON.parse(data.toString());
        chat_messages.push(`${parse.body.sender}: ${parse.body.message}`);
        console.log(chat_messages[chat_messages.length-1]);
    });
} );
async function saveAndSend() {
    if (chat_messages.length === 0) return;
    const safeTimeStamp = getSafeTimestamp();
    const url = process.env.DISCORD_LINK;
    fs.writeFileSync(`./logs/chat_log_${safeTimeStamp}`, chat_messages.join('\n'));
    const body = {
        embeds: [{
            title: 'Log do chat Minecraft',
            description: chat_messages.join('\n'),
            color: 0xFFFFFF,
            timestamp: new Date()
        }]
    };
    await axios.post(url, body);
}

process.on('SIGINT', async function() { await saveAndSend(); process.exit(); });
process.on('SIGTERM', async function() { await saveAndSend(); process.exit(); });
process.on('uncaughtException', async function(err) { console.error(err); await saveAndSend(); process.exit(); });