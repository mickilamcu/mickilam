export const author = 'Micki Lam';
export const portrait = 'assets/portrait.jpg';
export const email = 'mickilamcu@gmail.com';

export function profilePages() {
  return {
    about: `<section class="about">
      <h1 class="page-title">About</h1>
      <p>I’m drawn to issues on culture and social justice and particularly passionate about stories with human-centric narratives. I'm especially interested in individual life stories, the ways they connect to the community and the impact of administrative decisions on people.</p>
      <p>I am currently completing my Honours Bachelor degree in journalism and humanities at Carleton University. I have reported in both print and radio. My work has appeared at 680 NewsRadio, the Ottawa Citizen, TorontoToday and more.</p>
      <p>I am proficient in Cantonese and French.</p>
      <details class="about-statement">
        <summary>See more</summary>
        <p>I aim to represent a wide range of perspectives in my reporting. This is especially important in a society that is increasingly paranoid about living in a “pseudo-world.”</p>
        <p>A popular internet theory claims most online content is designed by bots to prompt synthetic engagement. French philosopher Jean Baudrillard argued mass media has flooded us with so much information that we now live among images and symbols instead of the real world. I, too, am contributing to this “Black Mirror”-esque illusion, he claims.</p>
        <p>I believe accurate journalism anchored on the stories of individuals opposes this simulation. The clearest picture of reality is created through the direct voices of a million individuals. Every experience is unique; collectively, they resist the regurgitation of ideas and protocol. By exposing myself to all perspectives, reporting with as little bias as possible and challenging preconceived notions, I hope to disrupt the algorithm designed by devices and in our minds.</p>
        <p>I strive to gain a fuller sense of the world and—much like Plato’s cave allegory—constantly seek out the complete truth amid the rise of artificial intelligence and declining public trust.</p>
        <p>There are more ways than ever to tell a story through multimedia and social media. I am motivated to hold power accountable and to expose broader social patterns by accurately representing the experiences of the individuals most affected. I want to help people build a larger picture of their community and champion voices that go unheard.</p>
        <p>When I am given the honour of learning a stranger’s life or stepping into their home, I aim to inform readers as closely as possible to the truth. I hope to contribute to revealing the fuller picture by reporting with accuracy and respect.</p>
      </details>
    </section>`,
    contact: `<section class="contact">
      <h1 class="page-title">Contact</h1>
      <p>You can reach me by email or connect on LinkedIn.</p>
      <div class="text-links">
        <a href="mailto:${email}">Email</a>
        <a href="https://www.linkedin.com/in/micki-lam-2182a23a7/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
      </div>
    </section>`
  };
}

