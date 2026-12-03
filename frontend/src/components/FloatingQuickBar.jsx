import { ShoppingBag, User } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { selectUser } from '../store/slices/authSlice.js';
import { selectCartSummary } from '../store/slices/cartSlice.js';
import { openCartDrawer } from '../store/slices/uiSlice.js';

export default function FloatingQuickBar() {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const { itemCount } = useSelector(selectCartSummary);

  return (
    <div className="floating-quick-bar" aria-label="Quick actions">
      <Link to={user ? '/profile' : '/login'} className="floating-quick-btn">
        <User size={18} />
        <span>Profile</span>
      </Link>
      <button
        type="button"
        className="floating-quick-btn"
        onClick={() => dispatch(openCartDrawer())}
      >
        <ShoppingBag size={18} />
        <span>Buy Now</span>
        {itemCount > 0 && <span className="count-pill">{itemCount}</span>}
      </button>
    </div>
  );
}
