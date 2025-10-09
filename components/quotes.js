// Hardcoded quotes as fallback
const quotes = [
    {
      text: "Talented people without discipline don't go anywhere.",
      author: "-Royce Gracie, UFC pioneer and champion",
      image: require('../assets/quote-images/Picture1.png') // You'll create these images
    },
    {
      text: "The losses are good... if you learn something.",
      author: "-Royce Gracie, UFC pioneer and champion",
      image: require('../assets/quote-images/Picture1.png')
    },
    {
      text: "You win the fight in the training camp, not on the day of the fight.",
      author: "-Royce Gracie, UFC pioneer and champion",
      image: require('../assets/quote-images/Picture1.png')
    },
    // Continue converting your quotes...
    {
      text: "True strength is not always shown through victory. Stand up, try again and display strength of heart.",
      author: "-Rickson Gracie, Legendary undefeated Gracie fighter",
      image: require('../assets/quote-images/Picture2.png')
    },
    // For quotes without images (fallback):
    {
      text: "Training is about skill development, not about winning or losing. You don’t need to win every battle, you only need to win the battles that count.",
      author: "-John Danaher, Coach to GSP and Gordon Ryan, considered the best coach of all time.",
      image: require('../assets/quote-images/Picture3.png')
    },
    {
      text: "When your opponent can only move where you allow them to, they're no longer fighting. They’re surviving. And survival is the first step towards surrender.",
      author: "-John Danaher, Coach to GSP and Gordon Ryan, considered the best coach of all time.",
      image: require('../assets/quote-images/Picture3.png')
    },
    {
      text: "Jiu-jitsu is not about proving yourself to others, it's about proving yourself to yourself.",
      author: "-Eddie Bravo, 10th Planet founder, ADCC medalist",
      image: require('../assets/quote-images/Picture4.png')
    },
    {
      text: "If you watch jiu jitsu done well, it looks like water moving around a solid structure.",
      author: "-Ryan Hall, UFC vet, ADCC medalist, and 50/50 pioneer.",
      image: require('../assets/quote-images/Picture5.png')
    },
    {
      text: "There is a difference between a fighter and a martial artist. A fighter is training for a purpose: He has a fight. I train for myself. I’m training all the time. My goal is perfection. But I will never reach perfection.",
      author: "-Georges St-Pierre, UFC Champion, considered the greatest MMA fighter of all time.",
      image: require('../assets/quote-images/Picture6.png')
    },
    {
      text: "With discipline, belief, and the right knowledge, we become the best we can be.",
      author: "-Georges St-Pierre, UFC Champion, considered the greatest MMA fighter of all time.",
      image: require('../assets/quote-images/Picture6.png')
    },
    {
      text: "Jiu-Jitsu is for everyone, young and old, fit and not so fit. Always remember, it’s not about being better than someone else, it’s about being better than you used to be.",
      author: "-Marcelo Garcia, ADCC champ, widely considered to be the greatest grappler of all time.",
      image: require('../assets/quote-images/Picture7.png')
    },
    {
      text: "Believe in yourself, train hard, and don’t let anyone tell you that you can’t make it.",
      author: "-André Galvão, Atos Founder, ADCC champ.",
      image: require('../assets/quote-images/Picture8.png')
    },
    {
      text: "Jiu-Jitsu taught me discipline, patience, and respect — values that I carry in every part of my life.",
      author: "-Mackenzie Dern, world champion and UFC veteran.",
      image: require('../assets/quote-images/Picture9.png')
    },
    {
      text: "Jiu-Jitsu is a tool for life. It teaches you to deal with pressure, to stay calm, and to think when you’re in the worst possible situation.",
      author: "-Roger Gracie, Greatest gi competitor ever.",
      image: require('../assets/quote-images/Picture10.png')
    },
    {
      text: "“The first lesson I learned in jiu-jitsu was to never be the first one to give up.",
      author: "-Helio Gracie, founder of Gracie Jiu Jitsu",
      image: require('../assets/quote-images/Picture11.png')
    },
    {
      text: "“Jiu-Jitsu is personal improvement. Every day on the mat you leave a better version of yourself.",
      author: "-Demian Maia, UFC vet, ADCC champion",
      image: require('../assets/quote-images/Picture12.png')
    },
    {
      text: "“Jiu-Jitsu is for the protection of the individual, the older man, the weak, the child, the lady, and the young woman — anyone who doesn’t have the physical attributes to defend themselves.”",
      author: "-Saulo Ribeiro, author of Jiu-Jitsu University.",
      image: require('../assets/quote-images/Picture13.png')
    },
    {
      text: "“A key element of jiu-jitsu is the ability to relax under pressure. The more relaxed you are, the more solutions you will see.”",
      author: "-John Danaher, Coach to GSP and Gordon Ryan, considered the best coach of all time. ",
      image: require('../assets/quote-images/Picture3.png')
    },
    {
      text: "“The maximum growth will come from you just being there as much as you can and spending as many quality hours on the mat as you can. And the best way to do that is just to enjoy what you’re doing. Then it doesn’t feel like hard work.”",
      author: "-Brandon McCaghren, PGF Founder, Head of 10th Planet Decatur, one of Eddie Bravo’s first Black Belts",
      image: require('../assets/quote-images/Picture14.png')
    },
    
  ];
  
  // Get a random quote
  export const getRandomQuote = () => {
    try {
      if (!quotes || !Array.isArray(quotes) || quotes.length === 0) {
        console.warn("Quotes array is empty or invalid");
        return { text: "Loading...", author: "", image: null };
      }
      return quotes[Math.floor(Math.random() * quotes.length)];
    } catch (error) {
      console.error("Error getting random quote:", error);
      return { text: "Error loading quote", author: "", image: null };
    }
  };
  
  // Get a quote with a specific author (optional)
  // export const getQuoteByAuthor = (authorName) => {
  //   const authorQuotes = quotes.filter(quote => 
  //     quote.author.toLowerCase().includes(authorName.toLowerCase())
  //   );
  //   if (authorQuotes.length === 0) return getRandomQuote();
  //   return authorQuotes[Math.floor(Math.random() * authorQuotes.length)];
  // };