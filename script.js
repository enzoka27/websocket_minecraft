const {WebSocketServer} = require('ws');
const wss = new WebSocketServer({port: 19131})
let chat_messages = [];
const fs = require('fs');
const axios = require('axios');
require('dotenv').config();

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
    const date = new Date();
    const day = date.getDate();
    const month = date.getMonth();
    const year = date.getFullYear();
    const hour = date.getHours();
    const minute = date.getMinutes();
    const url = process.env.DISCORD_LINK;
    fs.writeFileSync(`./logs/chat_log_${day}-${month+1}-${year}-${hour}h${minute}`, chat_messages.join('\n'));
    const body = {
        embeds: [{
            title: 'Log do chat Minecraft',
            description: chat_messages.join('\n'),
            color: 0xFFFFFF,
            footer: {
                text: `${day}/${month+1}/${year}, ${hour}h${minute}`
            }
        }]
    };
    await axios.post(url, body);
}

process.on('SIGINT', async function() { await saveAndSend(); process.exit(); });
process.on('SIGTERM', async function() { await saveAndSend(); process.exit(); });
process.on('uncaughtException', async function(err) { console.error(err); await saveAndSend(); process.exit(); });