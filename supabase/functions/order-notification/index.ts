
// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

console.log("Hello from Functions!")

serve(async (req) => {
    try {
        const { record } = await req.json()

        // Check if this is a new order
        if (record && record.status === 'new') {
            console.log(`New Order Received! ID: ${record.id}, Customer: ${record.customer_name}`)

            // Logic to send notification (e.g. FCM, OneSignal, or just log)
            // For now, we just simulate a successful notification trigger.

            return new Response(
                JSON.stringify({ message: "Notification processed", order: record.order_number }),
                { headers: { "Content-Type": "application/json" } },
            )
        }

        return new Response(
            JSON.stringify({ message: "No action needed" }),
            { headers: { "Content-Type": "application/json" } },
        )
    } catch (error) {
        return new Response(
            JSON.stringify({ error: error.message }),
            { headers: { "Content-Type": "application/json" }, status: 400 },
        )
    }
})
