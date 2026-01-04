#!/bin/bash

# Test Setup Script for Kitui Travellers Booking System

echo "🚀 Testing Kitui Travellers Booking System Setup"
echo "================================================"
echo ""

# Check Node.js
echo "1. Checking Node.js..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo "   ✅ Node.js installed: $NODE_VERSION"
else
    echo "   ❌ Node.js not found. Please install Node.js 18+"
    exit 1
fi

# Check pnpm
echo "2. Checking pnpm..."
if command -v pnpm &> /dev/null; then
    PNPM_VERSION=$(pnpm --version)
    echo "   ✅ pnpm installed: $PNPM_VERSION"
else
    echo "   ❌ pnpm not found. Installing..."
    npm install -g pnpm
fi

# Check dependencies
echo "3. Checking dependencies..."
if [ -d "node_modules" ]; then
    echo "   ✅ node_modules exists"
else
    echo "   ⚠️  node_modules not found. Running pnpm install..."
    pnpm install
fi

# Check Convex
echo "4. Checking Convex setup..."
if [ -d "convex" ]; then
    echo "   ✅ convex directory exists"
    if [ -f "convex/_generated/api.d.ts" ]; then
        echo "   ✅ Convex API types generated"
    else
        echo "   ⚠️  Convex API types not generated. Run: npx convex dev"
    fi
else
    echo "   ❌ convex directory not found"
fi

# Check environment file
echo "5. Checking environment configuration..."
if [ -f ".env.local" ]; then
    echo "   ✅ .env.local exists"
    
    # Check for required variables
    source .env.local 2>/dev/null || true
    
    if [ -z "$NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY" ]; then
        echo "   ⚠️  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY not set"
    else
        echo "   ✅ Clerk publishable key configured"
    fi
    
    if [ -z "$NEXT_PUBLIC_CONVEX_URL" ]; then
        echo "   ⚠️  NEXT_PUBLIC_CONVEX_URL not set"
    else
        echo "   ✅ Convex URL configured"
    fi
else
    echo "   ⚠️  .env.local not found. Create it from .env.local.example"
fi

# Test TypeScript compilation
echo "6. Testing TypeScript compilation..."
if pnpm exec tsc --noEmit 2>&1 | grep -q "error"; then
    echo "   ❌ TypeScript errors found"
    pnpm exec tsc --noEmit 2>&1 | head -10
else
    echo "   ✅ No TypeScript errors"
fi

# Test build
echo "7. Testing Next.js build..."
if pnpm run build 2>&1 | grep -q "Build error\|Error:"; then
    echo "   ❌ Build errors found"
    echo "   Check the output above for details"
else
    echo "   ✅ Build successful"
fi

echo ""
echo "================================================"
echo "✅ Setup check complete!"
echo ""
echo "Next steps:"
echo "1. Run 'npx convex dev' to initialize Convex"
echo "2. Configure .env.local with your API keys"
echo "3. Run 'pnpm dev' to start development server"
echo ""

