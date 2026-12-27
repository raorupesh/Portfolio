export const checkoutSteps = [
  {
    id: 'join',
    label: '1. Join',
    text: 'The shopper joins the waiting room. Redis tracks admission while the database retains control of inventory.',
    alt: 'Ridge Runner with ten pairs available and a Join queue button',
  },
  {
    id: 'hold',
    label: '2. Hold',
    text: 'A two-minute hold gives the shopper time to check the price and decide whether to complete the simulated purchase.',
    alt: 'Reserved pair with a countdown and checkout and cancellation controls',
  },
  {
    id: 'retry',
    label: '3. Retry',
    text: 'The server accepted checkout, but the reply never reached the shopper. Retrying in the same tab reuses the request key.',
    alt: 'Connection interrupted message with the original checkout action available',
  },
  {
    id: 'done',
    label: '4. Fulfill',
    text: 'The server returns the existing order and the worker finishes processing it. A separate replay test confirmed that 50 retries left 10 orders with exactly 10 simulated captures.',
    alt: 'Fulfilled Ridge Runner order with no payment taken',
  },
] as const;

export type CheckoutStepId = (typeof checkoutSteps)[number]['id'];
