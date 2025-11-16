import { Id, RegistredUser, UserData } from '../types';
import { users } from './store';

export const registerUser = (
  data: UserData,
  index: string | number,
): string | number | null => {
  const { name, password } = data;
  const existingUser: RegistredUser | undefined = users.find(
    (u) => u.name == name,
  );
  if (existingUser && existingUser.password !== password) {
    return null;
  }
  if (!existingUser) {
    registerNewUser(data, index);
  }
  return index;
};

const registerNewUser = (user: UserData, id: Id) => {
  const createdUser = { wins: 0, ...user, id };
  users.push(createdUser);
};

export const getWinners = () => {
  return users.sort((u1, u2) => u1.wins - u2.wins);
};

export const updateWinner = (id: Id) => {
  const user = users.find((user) => user.id === id);
  if (user) {
    user.wins = user.wins + 1;
  }
};
