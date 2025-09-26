import { NextRequest, NextResponse } from 'next/server';
import { firestore as db } from '@/lib/firebaseAdmin';
import * as nodemailer from 'nodemailer';
import { Timestamp } from 'firebase-admin/firestore';

export async function POST(req: NextRequest) {
  const { email } = await req.json();

  if (!email) {
    return NextResponse.json({ message: 'Email is required' }, { status: 400 });
  }

  try {
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresIn = 5 * 60 * 1000;

    const otpDocRef = db.collection('otps').doc(email);
    await otpDocRef.set({
      code: otpCode,
      createdAt: Timestamp.now(),
      expiresAt: new Date(Date.now() + expiresIn),
    });

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Your OTP for Authentication',
      text: `Your one-time password (OTP) is: ${otpCode}. It is valid for 5 minutes.`,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({ message: 'OTP sent successfully!' });
  } catch (error) {
    console.error('Error sending OTP:', error);
    return NextResponse.json({ message: 'Failed to send OTP' }, { status: 500 });
  }
}
