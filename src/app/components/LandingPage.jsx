"use client"

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import './LandingPage.css';

const LandingPage = () => {
    const router = useRouter();
    const [logoLoaded, setLogoLoaded] = useState(false);
    const [animationPhase, setAnimationPhase] = useState(0);

    useEffect(() => {
        // Redirect to login page after 3 seconds
        const timer = setTimeout(() => {
            router.push('/login');
        }, 3000);

        // Animation phases
        const animationTimer = setTimeout(() => setAnimationPhase(1), 500);
        const animationTimer2 = setTimeout(() => setAnimationPhase(2), 1000);
        const animationTimer3 = setTimeout(() => setAnimationPhase(3), 1500);

        // Cleanup timers on component unmount
        return () => {
            clearTimeout(timer);
            clearTimeout(animationTimer);
            clearTimeout(animationTimer2);
            clearTimeout(animationTimer3);
        };
    }, [router]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 px-2 sm:px-4 relative overflow-hidden">
            {/* Animated Background Elements */}
            <div className="absolute inset-0 overflow-hidden">
                {/* Floating gradient orbs - Blue theme */}
                <div className="absolute top-1/4 left-1/4 w-16 h-16 sm:w-24 sm:h-24 md:w-32 md:h-32 bg-gradient-to-r from-blue-400 to-blue-500 rounded-full opacity-15 sm:opacity-20 animate-float-slow"></div>
                <div className="absolute top-1/3 right-1/4 w-12 h-12 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-gradient-to-r from-blue-300 to-blue-400 rounded-full opacity-15 sm:opacity-20 animate-float-medium"></div>
                <div className="absolute bottom-1/4 left-1/3 w-14 h-14 sm:w-22 sm:h-22 md:w-28 md:h-28 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full opacity-15 sm:opacity-20 animate-float-fast"></div>
                <div className="absolute bottom-1/3 right-1/3 w-10 h-10 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-gradient-to-r from-blue-200 to-blue-300 rounded-full opacity-15 sm:opacity-20 animate-float-slow"></div>
                
                {/* Gradient mesh */}
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 via-blue-500/5 to-blue-400/5 sm:from-blue-600/10 sm:via-blue-500/10 sm:to-blue-400/10 animate-gradient-shift"></div>
            </div>

            <div className="text-center w-full max-w-xs sm:max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl relative z-10 px-2 sm:px-4">
                {/* Logo/Brand with Enhanced Gradient */}
                <div className="mb-8 sm:mb-12 relative">
                    {/* Logo Container with proper aspect ratio */}
                    <div className="logo-container mb-4 sm:mb-6">
                        <img 
                            src="/logo.png" 
                            alt="HVC Portal Logo" 
                            className={`logo-image ${
                                animationPhase >= 1 ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
                            }`}
                            onLoad={() => setLogoLoaded(true)}
                            onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextElementSibling.style.display = 'flex';
                            }}
                        />
                        <div className="fallback-logo absolute inset-0" style={{display: 'none'}}>
                            <div className={`w-full h-full logo-gradient rounded-full flex items-center justify-center shadow-2xl transition-all duration-1000 ${
                                animationPhase >= 1 ? 'scale-100 opacity-100 animate-pulse-glow' : 'scale-50 opacity-0'
                            }`} style={{
                                boxShadow: '0 0 30px rgba(59, 130, 246, 0.5), 0 0 60px rgba(37, 99, 235, 0.3), 0 0 90px rgba(29, 78, 216, 0.2)'
                            }}>
                                <span className="text-white fallback-text font-bold drop-shadow-lg">HVC</span>
                            </div>
                        </div>
                        
                        {/* Glowing ring around logo - properly sized */}
                        <div className={`logo-ring ${
                            animationPhase >= 2 ? 'active' : ''
                        }`}>
                            <div className="logo-ring-inner"></div>
                        </div>
                    </div>
                </div>

                {/* Welcome Message with Typewriter Effect */}
                <div className="mb-6 sm:mb-8 md:mb-12">
                    <h1 className={`text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold bg-gradient-to-r from-blue-300 via-blue-400 to-blue-500 bg-clip-text text-transparent mb-3 sm:mb-4 md:mb-6 transition-all duration-1000 leading-tight ${
                        animationPhase >= 2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                    }`}>
                        Welcome to HVC Portal
                    </h1>
                    <p className={`text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl text-white/90 mb-4 sm:mb-6 md:mb-8 transition-all duration-1000 delay-300 leading-relaxed px-2 ${
                        animationPhase >= 2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                    }`}>
                        Hi9 Health Video Content Portal
                    </p>
                </div>

                {/* Enhanced Loading Animation */}
                <div className={`flex flex-col justify-center items-center space-y-3 sm:space-y-4 mb-6 sm:mb-8 transition-all duration-1000 ${
                    animationPhase >= 3 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                }`}>
                    {/* Multi-layer loading spinner */}
                    <div className="relative">
                        <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 md:h-10 md:w-10 lg:h-12 lg:w-12 border-2 sm:border-4 border-white/20"></div>
                        <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 md:h-10 md:w-10 lg:h-12 lg:w-12 border-2 sm:border-4 border-transparent border-t-blue-400 absolute top-0 left-0" style={{animationDirection: 'reverse', animationDuration: '1.5s'}}></div>
                        <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 md:h-10 md:w-10 lg:h-12 lg:w-12 border-2 sm:border-4 border-transparent border-r-blue-500 absolute top-0 left-0" style={{animationDuration: '2s'}}></div>
                    </div>
                    
                    <div className="text-center">
                        <span className="text-white/80 text-xs sm:text-sm md:text-base font-medium">Redirecting to login...</span>
                        <div className="mt-1 sm:mt-2 flex justify-center space-x-1">
                            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-400 rounded-full animate-bounce"></div>
                            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-600 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                        </div>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className={`w-full bg-white/20 rounded-full h-1 transition-all duration-1000 ${
                    animationPhase >= 3 ? 'opacity-100' : 'opacity-0'
                }`}>
                    <div className="bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 h-1 rounded-full animate-progress-bar"></div>
                </div>
            </div>

            {/* Enhanced Decorative Elements - Mobile Optimized */}
            <div className="absolute inset-0 pointer-events-none">
                {/* Gradient particles - Blue theme */}
                <div className="absolute top-16 left-16 sm:top-20 sm:left-20 w-2 h-2 sm:w-3 sm:h-3 md:w-4 md:h-4 bg-gradient-to-r from-blue-400 to-blue-500 rounded-full opacity-40 sm:opacity-60 animate-float-slow floating-element"></div>
                <div className="absolute top-32 right-24 sm:top-40 sm:right-32 w-1.5 h-1.5 sm:w-2 sm:h-2 md:w-3 md:h-3 bg-gradient-to-r from-blue-300 to-blue-400 rounded-full opacity-40 sm:opacity-60 animate-float-medium floating-element"></div>
                <div className="absolute bottom-24 left-32 sm:bottom-32 sm:left-40 w-2.5 h-2.5 sm:w-3 sm:h-3 md:w-4 md:h-4 lg:w-5 lg:h-5 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full opacity-40 sm:opacity-60 animate-float-fast floating-element"></div>
                <div className="absolute bottom-16 right-16 sm:bottom-20 sm:right-20 w-1 h-1 sm:w-1.5 sm:h-1.5 md:w-2 md:h-2 bg-gradient-to-r from-blue-200 to-blue-300 rounded-full opacity-40 sm:opacity-60 animate-float-slow floating-element"></div>
                
                {/* Additional floating elements - Blue theme */}
                <div className="absolute top-1/2 left-6 sm:left-10 w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 bg-gradient-to-r from-blue-400 to-blue-500 rounded-full opacity-30 sm:opacity-40 animate-float-medium floating-element"></div>
                <div className="absolute top-1/3 right-6 sm:right-10 w-2 h-2 sm:w-3 sm:h-3 md:w-4 md:h-4 bg-gradient-to-r from-blue-300 to-blue-400 rounded-full opacity-30 sm:opacity-40 animate-float-fast floating-element"></div>
                
                {/* More decorative elements - Blue theme */}
                <div className="absolute top-12 right-12 sm:top-16 sm:right-16 w-1.5 h-1.5 sm:w-2 sm:h-2 md:w-3 md:h-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full opacity-35 sm:opacity-50 animate-float-slow floating-element"></div>
                <div className="absolute bottom-12 left-12 sm:bottom-16 sm:left-16 w-2 h-2 sm:w-3 sm:h-3 md:w-4 md:h-4 bg-gradient-to-r from-blue-400 to-blue-500 rounded-full opacity-35 sm:opacity-50 animate-float-medium floating-element"></div>
                <div className="absolute top-1/4 right-1/3 w-1 h-1 sm:w-1.5 sm:h-1.5 md:w-2 md:h-2 bg-gradient-to-r from-blue-200 to-blue-300 rounded-full opacity-40 sm:opacity-60 animate-float-fast floating-element"></div>
                <div className="absolute bottom-1/4 left-1/4 w-1.5 h-1.5 sm:w-2 sm:h-2 md:w-3 md:h-3 bg-gradient-to-r from-blue-300 to-blue-400 rounded-full opacity-35 sm:opacity-50 animate-float-slow floating-element"></div>
                
                {/* Subtle grid pattern - Mobile optimized */}
                <div className="absolute inset-0 opacity-3 sm:opacity-5" style={{
                    backgroundImage: `
                        linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)
                    `,
                    backgroundSize: '30px 30px'
                }}></div>
            </div>
        </div>
    );
};

export default LandingPage;
