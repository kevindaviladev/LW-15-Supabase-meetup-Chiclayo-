/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';


import { createClient } from "@/utils/supabase/client";
import { useState } from "react";

export default function LoginForm() {

  const [userForm, setUserForm] = useState({
    email: '',
    password: ''
  });

  const [loggedUser, setLoggedUser] = useState<any>(null);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUserForm({
      ...userForm,
      [e.target.name]: e.target.value,
    });
  };
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log(userForm);

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: userForm.email,
      password: userForm.password,
    })
    
    console.log({data, error});

    if (data) {
      setLoggedUser(data);
    }
  };

  return !loggedUser ? (
    <div className="max-w-md mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
      <h1 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-8">
        Welcome Back
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <input 
            type="email" 
            placeholder="Email Address" 
            name="email" 
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
        </div>
        
        <div>
          <input 
            type="password" 
            placeholder="Password" 
            name="password" 
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
        </div>
        
        <button 
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition-colors"
        >
          Sign In
        </button>
      </form>
    </div>
  ) : (
    <div>
      <h1>User data</h1>

      <pre><code>{JSON.stringify(loggedUser, null, 2)}</code></pre>
    </div>
  );
}