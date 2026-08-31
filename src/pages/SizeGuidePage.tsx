import { SIZE_GUIDE } from "../data/site";
import { Seo } from "../components/Seo";
import { WhatsAppIcon, WhatsAppLink } from "../components/WhatsAppLink";

export function SizeGuidePage() {
  return (
    <div className="page size-page">
      <Seo
        title="Size Guide | Zela Sri Lanka"
        description="Zela size guide for women's office and casual wear. Measurements in inches for sizes S, M, L and XL."
        path="/size-guide"
        image="/images/sizechart.webp"
      />
      <header className="section-header">
        <p className="eyebrow">Zela</p>
        <h1>Size guide</h1>
        <p className="section-text">{SIZE_GUIDE.note}</p>
      </header>

      <figure className="size-figure">
        <img
          src="/images/sizechart.webp"
          alt="Zela size guide chart with bust, waist, hip and shoulder measurements in inches for sizes S, M, L and XL"
          width={1536}
          height={1024}
          loading="lazy"
          decoding="async"
        />
      </figure>

      <div className="table-wrap">
        <table>
          <caption>Zela measurements in inches</caption>
          <thead>
            <tr>
              <th scope="col">Size</th>
              <th scope="col">Bust</th>
              <th scope="col">Waist</th>
              <th scope="col">Hip</th>
              <th scope="col">Shoulder</th>
            </tr>
          </thead>
          <tbody>
            {SIZE_GUIDE.sizes.map((row) => (
              <tr key={row.size}>
                <th scope="row">{row.size}</th>
                <td>{row.bust}</td>
                <td>{row.waist}</td>
                <td>{row.hip}</td>
                <td>{row.shoulder}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="quiet-note">{SIZE_GUIDE.tagline}</p>
      <WhatsAppLink className="btn btn-whatsapp" message="Hi Zela, I need help choosing a size.">
        <WhatsAppIcon />
        Ask about sizing
      </WhatsAppLink>
    </div>
  );
}
