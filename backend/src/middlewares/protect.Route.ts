import jwt, { JwtPayload } from 'jsonwebtoken'
import { Request, Response, NextFunction } from 'express'
import prisma from '../../db/prisma'

interface DecodedToken extends JwtPayload {
  userId: string
}

declare global {
  namespace Express {
    export interface Request {
      user?: {
        id: string
        fullName: string
        profilePic: string
        userName: string
      }
    }
  }
}

const protectRoute = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const token = req.cookies.jwt

    if (!token) {
      return res
        .status(401)
        .json({ error: 'Unauthorized - Token Not Provided' })
    }
    console.log('Token from frontend:', token)

    const jwtSecret = process.env.JWT_SECRET
    if (!jwtSecret) {
      return res
        .status(500)
        .json({ error: 'Server misconfiguration: JWT secret missing' })
    }

    let decoded: DecodedToken
    try {
      decoded = jwt.verify(token, jwtSecret) as DecodedToken
    } catch (verifyError: any) {
      console.error('JWT verify error:', verifyError.message)
      return res.status(401).json({ error: 'Unauthorized - Invalid Token' })
    }

    console.log('Decoded Token:', decoded)
    if (!decoded || !decoded.userId) {
      return res.status(401).json({ error: 'Unauthorized - Invalid Token' })
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, fullName: true, profilePic: true, userName: true },
    })
    console.log(process.env.JWT_SECRET)

    if (!user) {
      return res.status(401).json({ error: 'User Not Found' })
    }

    req.user = user

    next()
  } catch (error: any) {
    console.error('Error in Protected Route:', error.message)
    res.status(500).json({ error: 'Internal Server Error' })
  }
}

export default protectRoute
