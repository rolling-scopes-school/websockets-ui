export default function updateRooms(rooms){
    
    const rooms_u ={
    type: "update_room",
    data: JSON.stringify(
    rooms.map((u) => ({
        roomId: 'sosat;',
        roomUsers: JSON.stringify(
            [
                {
                name: 'dalbajob',
                index: 'eblan', 
                }
            ]
        )
    })
)
),
    id: 0
}
}