"use client";

import { useState } from "react";
import { showNotification } from "@/app/utils/notificationManager";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, ArrowRight, ArrowLeft, CheckCircle, KeyRound } from "lucide-react";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setSubmitted(true);
      setIsLoading(false);
      showNotification({
        title: "Reset Link Sent",
        message: "If this email exists, a reset link has been sent.",
        withClose: true,
      });
    }, 800);
  };

  return (
    <div className='flex flex-col w-dvw h-dvh items-center justify-center'>
      <h1>Forgot Password</h1>
  
      {submitted ? (
        <div>
          <p>Email sent!</p>
          <p>
            We have sent a password reset link to: <strong>{email}</strong>
          </p>
  
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setEmail('');
            }}
          >
            Try another email
          </button>
        </div>
      ) : (
        <form onSubmit={handleForgotPassword}>
          <div>
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
  
          <button type="submit" disabled={isLoading}>
            {isLoading ? 'Sending…' : 'Send Reset Link'}
          </button>
        </form>
      )}
  
      <div style={{ marginTop: 16 }}>
        <a href="/auth/login">Back to Sign In</a>
      </div>
    </div>
  );
  
};

export default ForgotPassword;
