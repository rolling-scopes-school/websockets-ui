import { httpServer } from "./src/http_server/index.js";
import { WebSocketServer } from "ws";
import createGame from "./src/game/create_game.js";
import updateRooms from "./src/game/update_rooms.js";
import startGame from "./src/game/start_game.js";
const HTTP_PORT = 8181;

const users = [];
let wins = 0;

console.log(`Start static http server on the ${HTTP_PORT} port!`);

const wss = new WebSocketServer({ server: httpServer });
wss.on("connection", function connection(ws) {
	ws.on("message", function incoming(message) {
		console.log("received: %s", message);
		let parsed;
		try {
			parsed = JSON.parse(message);
		} catch (e) {
			console.error("Error parsing message:", e);
			return;
		}
		let UserName, UserPassword;

		if (parsed.type === "reg") {
			try {
				const data = JSON.parse(parsed.data);
				UserName = data.name;
				UserPassword = data.password;
			} catch (e) {
				console.error("Error parsing message:", e);
				return;
			}
			if (
				users.find((user) => user.UserName === UserName) &&
				users.find((user) => user.UserPassword !== UserPassword)
			) {
				console.log("User already exists + wrong password");
				ws.send(
					JSON.stringify({
						type: "reg",
						data: JSON.stringify({
							name: UserName,
							index: 0,
							error: true,
							errorText: "Wrong password",
						}),
						id: 0,
					})
				);
			} else {
				console.log("new user");
				users.push({ name: UserName, password: UserPassword, wins: wins });
				console.log("User registered:", UserName);
				ws.send(
					JSON.stringify({
						type: "reg",
						data: JSON.stringify({
							name: UserName,
							index: UserName,
							error: 0,
							errorText: "",
						}),
						id: 0,
					})
				);
				const winners = {
					type: "update_winners",
					data: JSON.stringify(
						users.map((u) => ({
							name: u.name,
							wins: u.wins,
						}))
					),
					id: 0,
				};
				wss.clients.forEach((client) => {
					if (client.readyState === 1) {
						client.send(JSON.stringify(winners));
					}
				});
			}
		} else if (parsed.type === "create_room") {
			try {
				ws.send(createGame(UserName));
			} catch (e) {
				console.error("Error parsing message:", e);
				return;
			}
		} else if (parsed.type === "add_ships") {
			ws.send(startGame(message, UserName));
		}
	});
});

httpServer.listen(HTTP_PORT, () => {
	console.log(`Server is listening on port ${HTTP_PORT}`);
	console.log(`WebSocket server is listening on port ${HTTP_PORT}`);
});
