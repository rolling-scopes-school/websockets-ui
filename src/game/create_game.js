export default function createGame(name) {
	const create_game_const  = JSON.stringify({
		type: "create_game",
		data: JSON.stringify({
			idGame: name + "1",
			idPlayer: name,
		}),
		id: 0,
	});
	return create_game_const;
}