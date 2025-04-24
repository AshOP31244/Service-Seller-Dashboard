import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Shield, 
  Users, 
  Briefcase, 
  TrendingUp, 
  Star, 
  CheckCircle,
  Baby,
  Wrench,
  Zap,
  Car,
  Paintbrush,
  Hammer,
  Heart,
  TreePine,
  UserSearch,
  ClipboardList
} from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();

  const stats = [
    {
      title: 'Active Workers',
      value: '500+',
      icon: Users,
      description: 'Skilled professionals ready to help',
    },
    {
      title: 'Services Completed',
      value: '10,000+',
      icon: CheckCircle,
      description: 'Successfully delivered projects',
    },
    {
      title: 'Customer Rating',
      value: '4.8/5',
      icon: Star,
      description: 'Average customer satisfaction',
    },
    {
      title: 'Growth Rate',
      value: '85%',
      icon: TrendingUp,
      description: 'Year over year platform growth',
    },
  ];

  const services = [
    {
      title: 'Babysitting',
      icon: Baby,
      description: 'Professional childcare services',
      price: 'From $15/hr',
      image: 'https://images.unsplash.com/photo-1544776193-352d25ca82cd?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80'
    },
    {
      title: 'Plumbing',
      icon: Wrench,
      description: 'Expert plumbing solutions',
      price: 'From $40/hr',
      image: 'https://images.unsplash.com/photo-1581244277943-fe4a9c777189?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80'
    },
    {
      title: 'Electrical Work',
      icon: Zap,
      description: 'Licensed electrical services',
      price: 'From $45/hr',
      image: 'https://images.unsplash.com/photo-1621905251918-48416bd8575a?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80'
    },
    {
      title: 'Car Washing',
      icon: Car,
      description: 'Professional car cleaning',
      price: 'From $25/hr',
      image: 'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80'
    },
    {
      title: 'House Painting',
      icon: Paintbrush,
      description: 'Interior & exterior painting',
      price: 'From $35/hr',
      image: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80'
    },
    {
      title: 'Carpentry',
      icon: Hammer,
      description: 'Custom woodwork & repairs',
      price: 'From $40/hr',
      image: 'https://images.unsplash.com/photo-1601564921647-b446839a3fd5?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80'
    },
    {
      title: 'Elder Care',
      icon: Heart,
      description: 'Compassionate senior care',
      price: 'From $20/hr',
      image: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80'
    },
    {
      title: 'Gardening',
      icon: TreePine,
      description: 'Professional landscaping',
      price: 'From $30/hr',
      image: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80'
    }
  ];

  const features = [
    {
      title: 'For Customers',
      description: 'Find skilled professionals for your service needs',
      benefits: [
        'Access to verified service providers',
        'Competitive pricing',
        'Secure payment system',
        'Real-time service tracking',
      ],
      cta: 'Hire a Professional',
      onClick: () => navigate('/register'),
      image: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80',
    },
    {
      title: 'For Service Providers',
      description: 'Join our platform and grow your business',
      benefits: [
        'Access to quality clients',
        'Flexible working hours',
        'Secure payments',
        'Professional growth',
      ],
      cta: 'Start Earning',
      onClick: () => navigate('/register'),
      image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-100 to-white text-black">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80"
            alt="Background"
            className="h-full w-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/95 to-white/90" />
        </div>
        
        <div className="relative px-4 py-24 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mx-auto max-w-7xl text-center"
          >
            <motion.div
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5 }}
              className="mb-8 flex justify-center"
            >
              <Shield className="h-16 w-16 text-blue-500" />
            </motion.div>
            <h1 className="text-4xl font-bold tracking-tight text-black sm:text-6xl">
              Connect with Skilled Professionals
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600">
              Your one-stop platform for finding and hiring skilled service providers.
              Get your tasks done by verified professionals.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/Signup')}
                className="rounded-md bg-blue-500 px-8 py-3 text-lg font-semibold text-white shadow-sm hover:bg-blue-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
              >
                Get Started
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/login')}
                className="rounded-md border border-gray-300 px-8 py-3 text-lg font-semibold text-black hover:bg-gray-100"
              >
                Sign In
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Services Section */}
      <div className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-black sm:text-4xl">
              Our Services
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              Browse through our wide range of professional services
            </p>
          </div>
          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service, index) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="group relative overflow-hidden rounded-2xl bg-white shadow p-6"
              >
                <div className="absolute inset-0">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="h-full w-full object-cover opacity-10 transition-opacity group-hover:opacity-20"
                  />
                </div>
                <div className="relative">
                  <div className="flex items-center justify-between">
                    {service.icon && (
                      <div className="h-8 w-8">
                        <service.icon className="h-full w-full text-black" />
                      </div>
                    )}
                    <span className="text-sm font-medium text-blue-500">{service.price}</span>
                  </div>
                  <h3 className="mt-4 text-xl font-semibold text-black">{service.title}</h3>
                  <p className="mt-2 text-sm text-gray-600">{service.description}</p>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => navigate('/register')}
                    className="mt-4 w-full rounded-lg bg-blue-500 px-4 py-2 text-white transition-colors hover:bg-blue-600"
                  >
                    Book Now
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative overflow-hidden rounded-2xl bg-white shadow p-8"
              >
                <stat.icon className="h-8 w-8 text-blue-500" />
                <p className="mt-6 text-3xl font-bold tracking-tight text-black">
                  {stat.value}
                </p>
                <p className="mt-2 text-base font-semibold text-gray-600">
                  {stat.title}
                </p>
                <p className="mt-1 text-sm text-gray-500">{stat.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid gap-16 lg:grid-cols-2">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, x: index === 0 ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="relative overflow-hidden rounded-2xl bg-white shadow p-8"
              >
                <div className="absolute inset-0">
                  <img
                    src={feature.image}
                    alt={feature.title}
                    className="h-full w-full object-cover opacity-10"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-white/80" />
                </div>
                <div className="relative">
                  <h3 className="text-2xl font-bold text-black">{feature.title}</h3>
                  <p className="mt-2 text-gray-600">{feature.description}</p>
                  <ul className="mt-6 space-y-3">
                    {feature.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-center text-gray-600">
                        <CheckCircle className="mr-2 h-5 w-5 text-blue-500" />
                        {benefit}
                      </li>
                    ))}
                  </ul>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={feature.onClick}
                    className="mt-8 rounded-lg bg-blue-500 px-6 py-3 text-white hover:bg-blue-600"
                  >
                    {feature.cta}
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
