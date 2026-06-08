import jwt from 'jsonwebtoken'
import { Response } from 'express'

const generateToken = (userId: string, res: Response) => {
  const jwtSecret = process.env.JWT_SECRET
  if (!jwtSecret) {
    throw new Error('JWT_SECRET is not configured')
  }

  const token = jwt.sign({ userId }, jwtSecret, {
    expiresIn: '15d',
  })
  console.log('Token being sent:', token)

  const isProduction = process.env.NODE_ENV === 'production'
  res.cookie('jwt', token, {
    maxAge: 60 * 60 * 24 * 15 * 1000, // in ms
    httpOnly: true,
    sameSite: isProduction ? 'none' : 'lax',
    secure: isProduction,
  })
}

export default generateToken
