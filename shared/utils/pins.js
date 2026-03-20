import bcrypt from 'bcryptjs';

export const hashPin = (pin) => bcrypt.hashSync(pin, 10);

export const verifyPin = (pin, hash) => bcrypt.compareSync(pin, hash);
