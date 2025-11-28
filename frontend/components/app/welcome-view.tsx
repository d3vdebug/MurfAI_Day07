import { Button } from '@/components/livekit/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/livekit/select';
import { ShoppingCart, Apple, Truck, Star, Zap, ArrowRight, CheckCircle, Phone, Heart, Leaf } from 'lucide-react';
import { useSession } from '@/components/app/session-provider';
import { motion } from 'motion/react';

interface WelcomeViewProps {
  startButtonText?: string;
  onStartCall: (mode: string) => void;
}



export const WelcomeView = ({
  startButtonText,
  onStartCall,
  ref,
}: React.ComponentProps<'div'> & WelcomeViewProps) => {
  return (
    <div ref={ref} className="relative">
      {/* Vibrant Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-green-50/50 via-yellow-50/30 to-orange-50/40"></div>
      <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-gradient-to-br from-green-400/10 to-emerald-500/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-1/4 left-1/4 w-48 h-48 bg-gradient-to-tr from-yellow-400/10 to-orange-400/10 rounded-full blur-2xl"></div>
      <div className="absolute top-1/2 left-1/2 w-32 h-32 bg-gradient-to-tr from-red-400/5 to-pink-400/5 rounded-full blur-xl"></div>

      {/* Hero Section */}
      <section className="py-20 bg-transparent flex items-center justify-center relative z-10">
        <div className="container mx-auto px-8">
          <div className="max-w-4xl mx-auto text-center">

            {/* Professional Content Layout */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="space-y-8"
            >
              {/* Status Badge */}
              <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-medium border border-green-200/50">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                Fresh Daily • Local Produce • Fast Delivery
              </div>

              {/* Main Headline */}
              <div className="space-y-3">
                <h1 className="text-5xl md:text-6xl font-bold text-gray-900 tracking-tight">
                  <span className="block text-green-700">FreshMart</span>
                  <span className="block text-orange-600">Grocery Store</span>
                </h1>

                <p className="text-xl text-gray-600 leading-relaxed max-w-2xl mx-auto font-light">
                  Your neighborhood grocery destination for fresh produce, quality groceries, and household essentials.
                  Shop online or visit our store for the best deals and freshest ingredients.
                </p>
              </div>

              {/* Key Features */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center items-center max-w-2xl mx-auto">
                <div className="flex items-center gap-2 text-gray-700">
                  <CheckCircle className="size-5 text-green-600" />
                  <span className="font-medium">Fresh Daily Produce</span>
                </div>
                <div className="hidden sm:block w-1 h-1 bg-gray-400 rounded-full"></div>
                <div className="flex items-center gap-2 text-gray-700">
                  <CheckCircle className="size-5 text-green-600" />
                  <span className="font-medium">Fast Delivery</span>
                </div>
                <div className="hidden sm:block w-1 h-1 bg-gray-400 rounded-full"></div>
                <div className="flex items-center gap-2 text-gray-700">
                  <CheckCircle className="size-5 text-green-600" />
                  <span className="font-medium">Best Prices</span>
                </div>
              </div>

              {/* Call to Action */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
                <Button
                  onClick={() => onStartCall('learn')}
                  className="bg-green-600 hover:bg-green-700 text-white px-8 py-6 rounded-lg font-semibold text-base shadow-lg hover:shadow-xl transition-all duration-300 group"
                >
                  Order Now
                  <ShoppingCart className="ml-2 size-4" />
                </Button>
                
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Menu Categories Section */}
      <section className="py-10 bg-transparent relative z-10">
        <div className="container mx-auto px-8">
          

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="bg-gradient-to-br from-green-50 to-emerald-100 p-6 rounded-2xl border border-green-200/50 hover:shadow-xl transition-all duration-300 group text-center"
            >
              <div className="bg-green-600 p-3 rounded-xl w-fit mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <Apple className="size-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Fresh Fruits</h3>
              <p className="text-sm text-gray-600">Seasonal & Local</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="bg-gradient-to-br from-red-50 to-pink-100 p-6 rounded-2xl border border-red-200/50 hover:shadow-xl transition-all duration-300 group text-center"
            >
              <div className="bg-red-500 p-3 rounded-xl w-fit mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <Leaf className="size-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Vegetables</h3>
              <p className="text-sm text-gray-600">Organic & Fresh</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="bg-gradient-to-br from-yellow-50 to-amber-100 p-6 rounded-2xl border border-yellow-200/50 hover:shadow-xl transition-all duration-300 group text-center"
            >
              <div className="bg-yellow-500 p-3 rounded-xl w-fit mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <ShoppingCart className="size-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Pantry Items</h3>
              <p className="text-sm text-gray-600">Grains & Spices</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="bg-gradient-to-br from-blue-50 to-indigo-100 p-6 rounded-2xl border border-blue-200/50 hover:shadow-xl transition-all duration-300 group text-center"
            >
              <div className="bg-blue-500 p-3 rounded-xl w-fit mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <Truck className="size-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Delivery</h3>
              <p className="text-sm text-gray-600">Same Day</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}


      {/* Contact Section */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.6 }}
        className="fixed bottom-6 left-0 flex w-full items-center justify-center z-50"
      >
        <div className="bg-white rounded-lg px-6 py-3 shadow-lg border border-gray-200">
          <p className="text-gray-600 text-sm">
            Questions about our products?{' '}
            <a
              target="_blank"
              rel="noopener noreferrer"
              href="tel:+1-555-FRESH"
              className="text-green-600 hover:text-green-700 font-medium transition-colors"
            >
              Call us: (555) 737-3742
            </a>
          </p>
        </div>
      </motion.div>
    </div>
  );
};
