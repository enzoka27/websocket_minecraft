const {WebSocketServer} = require('ws');
const wss = new WebSocketServer({port: 19131})
let chat_messages = [];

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