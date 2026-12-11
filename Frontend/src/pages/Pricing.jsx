import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import axios from 'axios';
import { serverUrl } from '../App';

function Pricing() {
    const navigate = useNavigate();
    const [selectedPrice, setSelectedPrice] = useState(null);
    const [paying, setPaying] = useState(false);
    const [payingAmount, setPayingAmount] = useState(null);

    const handlePaying = async (amount) => {
        try {
            setPayingAmount(amount);
            setPaying(true);

            const baseUrl = serverUrl.replace(/\/+$/, '');

            const result = await axios.post(
                `${baseUrl}/api/credit/order`,
                { amount },
                { withCredentials: true }
            );

            const checkoutUrl = result.data?.url;

            if (
                typeof checkoutUrl === 'string' &&
                checkoutUrl.startsWith('https://')
            ) {
                window.location.href = checkoutUrl;
                return;
            }

            console.error('Invalid Stripe checkout URL:', result.data);
            alert('Unable to start payment. Please try again.');
        } catch (error) {
            console.error(
                'Payment error:',
                error.response?.data || error.message
            );

            alert(
                error.response?.data?.message ||
                'Payment failed. Please try again.'
            );
        } finally {
            setPaying(false);
            setPayingAmount(null);
        }
    };

    return (
        <div className="relative min-h-screen bg-gray-100 px-6 py-10">
            <button
                onClick={() => navigate('/')}
                className="mb-6 flex items-center gap-2 text-gray-600 hover:text-black"
            >
                ⬅️ Back
            </button>

            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-10 text-center"
            >
                <h1 className="text-3xl font-bold">Buy Credits</h1>
                <p className="mt-2 text-gray-600">
                    Choose a plan that fits your study needs
                </p>
            </motion.div>

            <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-3">
                <PricingCard
                    title="Starter"
                    price="₹100"
                    amount={100}
                    credits="50 Credits"
                    description="Perfect for quick revisions"
                    features={[
                        'Generate AI notes',
                        'Exam-focused answer',
                        'Diagram & charts support',
                        'Fast generation',
                    ]}
                    selectedPrice={selectedPrice}
                    setSelectedPrice={setSelectedPrice}
                    onBuy={handlePaying}
                    paying={paying}
                    payingAmount={payingAmount}
                />

                <PricingCard
                    popular
                    title="Popular"
                    price="₹200"
                    amount={200}
                    credits="120 Credits"
                    description="Best value for students"
                    features={[
                        'All Starter features',
                        'More credits per ₹',
                        'Revision mode access',
                        'Priority AI response',
                    ]}
                    selectedPrice={selectedPrice}
                    setSelectedPrice={setSelectedPrice}
                    onBuy={handlePaying}
                    paying={paying}
                    payingAmount={payingAmount}
                />

                <PricingCard
                    title="Pro Learner"
                    price="₹500"
                    amount={500}
                    credits="300 Credits"
                    description="For serious exam preparation"
                    features={[
                        'Maximum credits value',
                        'Unlimited revision',
                        'Charts & diagrams',
                        'Ideal for full syllabus',
                    ]}
                    selectedPrice={selectedPrice}
                    setSelectedPrice={setSelectedPrice}
                    onBuy={handlePaying}
                    paying={paying}
                    payingAmount={payingAmount}
                />
            </div>
        </div>
    );
}

function PricingCard({
    title,
    price,
    amount,
    credits,
    description,
    features,
    popular,
    selectedPrice,
    setSelectedPrice,
    onBuy,
    paying,
    payingAmount,
}) {
    const isSelected = selectedPrice === amount;
    const isPayingThisCard = paying && payingAmount === amount;

    return (
        <motion.div
            onClick={() => setSelectedPrice(amount)}
            whileHover={{ y: -4 }}
            className={`relative cursor-pointer rounded-xl border bg-white p-6 transition ${
                isSelected
                    ? 'border-black'
                    : popular
                    ? 'border-indigo-500'
                    : 'border-gray-200'
            }`}
        >
            {popular && !isSelected && (
                <span className="absolute right-4 top-4 rounded bg-indigo-600 px-2 py-1 text-xs text-white">
                    Popular
                </span>
            )}

            {isSelected && (
                <span className="absolute right-4 top-4 rounded bg-black px-2 py-1 text-xs text-white">
                    Selected
                </span>
            )}

            <h2 className="text-xl font-semibold">{title}</h2>

            <p className="mt-1 text-sm text-gray-500">
                {description}
            </p>

            <div className="mt-4">
                <p className="text-3xl font-bold">{price}</p>
                <p className="text-sm text-indigo-600">{credits}</p>
            </div>

            <button
                disabled={paying}
                onClick={(e) => {
                    e.stopPropagation();
                    onBuy(amount);
                }}
                className={`mt-5 w-full rounded-lg py-2 font-medium transition ${
                    paying
                        ? 'cursor-not-allowed bg-gray-300 text-gray-600'
                        : isSelected
                        ? 'bg-black text-white'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                }`}
            >
                {isPayingThisCard ? 'Processing...' : 'Buy Now'}
            </button>

            <ul className="mt-5 space-y-2 text-sm text-gray-600">
                {features.map((feature, index) => (
                    <li key={index} className="flex gap-2">
                        <span className="text-green-600">✓</span>
                        {feature}
                    </li>
                ))}
            </ul>
        </motion.div>
    );
}

export default Pricing;