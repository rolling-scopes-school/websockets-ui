export default function startGame(message, username) {
	console.log("creating game");
	message = JSON.parse(message);
	message = JSON.parse(message.data);
	console.log(message);
	const return_data = JSON.stringify({
		type: "add_ships",
		data: JSON.stringify({
			ships: message.ships,
			currentPlayerIndex: username,
		}),
		id: 0,
	});
	console.log("all data out", message.position);
	return return_data;
}
