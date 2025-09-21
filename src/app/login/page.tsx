"use client";

import { useState, useEffect } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";

const LoginPage = () => {
  const router = useRouter();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [recaptchaReady, setRecaptchaReady] = useState(false);

  // Check if grecaptcha is ready
  useEffect(() => {
    const interval = setInterval(() => {
      if (window.grecaptcha && typeof window.grecaptcha.ready === "function") {
        clearInterval(interval);
        setRecaptchaReady(true);
      }
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (!recaptchaReady) {
        setMessage("reCAPTCHA not ready. Try again in a few seconds.");
        setLoading(false);
        return;
      }

      window.grecaptcha.ready(() => {
        window.grecaptcha
          .execute(process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!, {
            action: "login",
          })
          .then(async (token: string) => {
            const payload = {
              ...formData,
              recaptcha_token: token,
            };

            const res = await fetch("https://django-backend-777268942678.asia-south1.run.app/api/login", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify(payload),
            });

            const data = await res.json();

            if (!res.ok) {
              setMessage(data.error || "Login failed");
            } else {
              localStorage.setItem("access_token", data.access);
              localStorage.setItem("refresh_token", data.refresh);
              setMessage("Login successful!");

              setTimeout(() => {
                router.push("/chat");
              }, 1000);
            }

            setLoading(false);
          });
      });
    } catch (error) {
      console.error("Login error:", error);
      setMessage("Something went wrong. Try again.");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 border rounded shadow">
      <Script
        src={`https://www.google.com/recaptcha/api.js?render=${process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}`}
        strategy="beforeInteractive"
      />
      <h1 className="text-2xl font-bold mb-4">Login</h1>
      {message && <p className="mb-4 text-red-600">{message}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="username"
          placeholder="Username"
          value={formData.username}
          onChange={handleChange}
          required
          className="w-full p-2 border rounded"
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
          className="w-full p-2 border rounded"
        />
        <button
          type="submit"
          disabled={loading || !recaptchaReady}
          className={`w-full p-2 rounded text-white ${
            loading || !recaptchaReady ? "bg-gray-400" : "bg-blue-600"
          }`}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
};

export default LoginPage;
