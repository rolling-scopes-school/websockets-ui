const getRandomNumber = () => {
  return Math.floor(Math.random() * (10000 - 1 + 1) + 1);
}

const getRandomNumberInclusive = (min: number, max: number) => {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1) + min)
}
export { getRandomNumber, getRandomNumberInclusive };