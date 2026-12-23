import ContactButtons from './ContactButtons.jsx';
import Icon from './Icon.jsx';
import Photo from './Photo.jsx';

export default function Hero({ enquiry, update, goToEnquiry }) {
  const onSubmit = (e) => {
    e.preventDefault();
    goToEnquiry();
  };

  return (
    <section className="hero" id="top">
      <div className="hero-top">
        <div className="hero-copy">
          <h1>Packers and Movers in Madurai for a Move That Feels More Manageable</h1>
          <p>
            Moving home in Madurai or shifting to another city? Start with a team that listens to the details. Green World
            Relocators helps you discuss packing, household shifting, office relocation and transportation requirements
            before you decide how to move.
          </p>
          <ContactButtons onDark />
        </div>
        <Photo className="hero-photo" name="local" priority sizes="(min-width: 960px) 55vw, 100vw" alt="Green World Relocators team loading cartons into a truck" />
      </div>
      <div className="wrap">
        <form className="route" onSubmit={onSubmit}>
          <div className="route-intro">
            <h2>From your current door to the next one.</h2>
            <p>Tell us what is moving, where it is going and what kind of support you need. We’ll discuss the suitable service and quotation with you.</p>
          </div>
          <div className="route-fields">
            <label>
              Moving from
              <input value={enquiry.from} onChange={(e) => update({ from: e.target.value })} placeholder="Pickup area" autoComplete="off" />
            </label>
            <span className="route-line" aria-hidden="true" />
            <label>
              Moving to
              <input value={enquiry.to} onChange={(e) => update({ to: e.target.value })} placeholder="Area or city" autoComplete="off" />
            </label>
            <button className="btn btn-green" type="submit">
              Continue
              <Icon name="arrow" />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
