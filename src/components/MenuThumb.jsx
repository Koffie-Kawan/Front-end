export default function MenuThumb({ menu, small = false }) {
  return (
    <div className={`thumb t-${menu.kategori} ${small ? 'sm' : ''}`} aria-hidden="true">
      {menu.foto && <img src={menu.foto} alt="" loading="lazy" />}
    </div>
  );
}
