import { Link } from "react-router-dom";

import {
  Wine,
  Phone,
  MessageCircle
} from "lucide-react";

import { createContactLink } from "../utils/whatsapp";

export function About() {
  return (
    <main>

      <section className="page-banner">
        <span className="eyebrow gold-text">
          OUR STORY
        </span>

        <h1>About Chrismilli</h1>

        <p>Every bottle. A story.</p>
      </section>

      <section className="container section info-layout">

        <div className="info-art">
          <Wine size={150} strokeWidth={0.8} />
        </div>

        <div className="info-copy">

          <span className="eyebrow">
            THE CHRISMILLI EXPERIENCE
          </span>

          <h2>Exceptional moments begin here.</h2>

          <p>
            Chrismilli brings together a collection
            of wines for celebrations, gatherings,
            gifting and special occasions.
          </p>

          <p>
            Our online store makes it easy to
            discover products, choose individual
            bottles or cartons, and communicate
            directly with our team to conclude
            your order.
          </p>

          <Link
            to="/shop"
            className="primary-button"
          >
            Explore collection
          </Link>

        </div>

      </section>

    </main>
  );
}

export function Contact() {
  return (
    <main>

      <section className="page-banner">
        <h1>Contact us</h1>

        <p>We would love to hear from you.</p>
      </section>

      <section className="container section">

        <div className="contact-grid">

          <article className="contact-card">

            <MessageCircle size={36} />

            <h2>WhatsApp</h2>

            <p>
              Contact us for product availability,
              orders and delivery enquiries.
            </p>

            <a
              className="whatsapp-button"
              href={createContactLink()}
              target="_blank"
              rel="noopener noreferrer"
            >
              Start a conversation
            </a>

          </article>

          <article className="contact-card">

            <Phone size={36} />

            <h2>Telephone</h2>

            <p>
              Speak directly with Chrismilli.
            </p>

            <a
              href="tel:+2349037923291"
              className="outline-button"
            >
              09037923291
            </a>

          </article>

        </div>

      </section>

    </main>
  );
}

export function FAQ() {
  const questions = [
    {
      question: "How do I place an order?",
      answer:
        "Browse our collection, select your products and quantities, add them to your shopping bag and continue on WhatsApp."
    },
    {
      question: "Can I purchase individual bottles?",
      answer:
        "Yes. You can select either individual bottles or cartons depending on product availability."
    },
    {
      question: "How many bottles are in a carton?",
      answer:
        "The number varies by product. Each product page displays its carton size."
    },
    {
      question: "How do I pay?",
      answer:
        "Payment instructions are provided directly by Chrismilli after your order is confirmed on WhatsApp."
    },
    {
      question: "How much does delivery cost?",
      answer:
        "Delivery charges depend on your location and will be confirmed when you contact us."
    },
    {
      question: "Are online orders automatically confirmed?",
      answer:
        "No. Your order is confirmed by the Chrismilli team after availability, payment and delivery details are agreed."
    }
  ];

  return (
    <main>

      <section className="page-banner">
        <h1>Frequently asked questions</h1>
        <p>Everything you need to know.</p>
      </section>

      <section className="container section faq-list">

        {questions.map((item) => (
          <details key={item.question}>

            <summary>{item.question}</summary>

            <p>{item.answer}</p>

          </details>
        ))}

      </section>

    </main>
  );
}