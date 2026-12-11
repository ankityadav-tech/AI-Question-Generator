import dotenv from "dotenv";
dotenv.config();

import Stripe from "stripe";
import UserModel from "../models/user.model.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const CREDIT_MAP = {
    100: 50,
    200: 120,
    500: 300,
};

export const createCreditsOrder = async (req, res) => {
    try {
        const userId = req.userId;
        const amount = Number(req.body.amount);

        if (!userId) {
            return res.status(401).json({
                message: "User not authenticated",
            });
        }

        if (!Object.prototype.hasOwnProperty.call(CREDIT_MAP, amount)) {
            return res.status(400).json({
                message: "Invalid credits plan",
            });
        }

        if (!process.env.CLIENT_URL) {
            return res.status(500).json({
                message: "CLIENT_URL is missing in environment variables",
            });
        }

        const clientUrl = process.env.CLIENT_URL.replace(/\/+$/, "");

        const session = await stripe.checkout.sessions.create({
            mode: "payment",
            success_url: `${clientUrl}/payment-success`,
            cancel_url: `${clientUrl}/payment-failed`,
            line_items: [
                {
                    price_data: {
                        currency: "inr",
                        product_data: {
                            name: `${CREDIT_MAP[amount]} credits`,
                        },
                        unit_amount: amount * 100,
                    },
                    quantity: 1,
                },
            ],
            metadata: {
                userId: String(userId),
                credits: String(CREDIT_MAP[amount]),
            },
        });

        return res.status(200).json({
            url: session.url,
        });
    } catch (error) {
        console.error("Stripe checkout error:", error.message);
        console.error("Stripe error type:", error.type);
        console.error("Stripe error code:", error.code);

        return res.status(500).json({
            message: "Stripe checkout failed",
            error: error.message,
            code: error.code || null,
        });
    }
};

export const stripeWebhook = async (req, res) => {
    const signature = req.headers["stripe-signature"];

    if (!process.env.STRIPE_WEBHOOK_SECRET) {
        console.error("STRIPE_WEBHOOK_SECRET is missing");

        return res.status(500).json({
            message: "Webhook configuration error",
        });
    }

    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (error) {
        console.error("Webhook signature error:", error.message);
        return res.status(400).send("Webhook Error");
    }

    try {
        if (event.type === "checkout.session.completed") {
            const session = event.data.object;

            if (session.payment_status !== "paid") {
                return res.json({ received: true });
            }

            const userId = session.metadata?.userId;
            const creditsToAdd = Number(session.metadata?.credits);

            if (
                !userId ||
                !Number.isFinite(creditsToAdd) ||
                creditsToAdd <= 0
            ) {
                console.error("Invalid checkout session metadata");

                return res.status(400).json({
                    message: "Invalid metadata",
                });
            }

            const updatedUser = await UserModel.findByIdAndUpdate(
                userId,
                {
                    $inc: { credits: creditsToAdd },
                    $set: { isCreditAvailble: true },
                },
                { new: true }
            );

            if (!updatedUser) {
                console.error("User not found for payment:", userId);

                return res.status(404).json({
                    message: "User not found",
                });
            }
        }

        return res.json({ received: true });
    } catch (error) {
        console.error("Webhook processing error:", error.message);

        return res.status(500).json({
            message: "Webhook processing failed",
        });
    }
};