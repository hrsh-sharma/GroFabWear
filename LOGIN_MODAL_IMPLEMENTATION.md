# Login Prompt Modal — Implementation Guide

Show a "Please log in" popup when a logged-out user clicks **Add to Cart**, **Buy Now**, **Wishlist**, or **Quick View** instead of redirecting them to a full login page.

---

## 1. Create the Login Modal Component

Create folder: `src/app/shared/components/widgets/modal/login-modal/`

### `login-modal.component.ts`

```typescript
import { Component, ViewChild, TemplateRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-login-modal',
  templateUrl: './login-modal.component.html',
  styleUrls: ['./login-modal.component.scss']
})
export class LoginModalComponent {

  public modalOpen: boolean = false;
  private closeResult: string;

  @ViewChild("loginModal", { static: false }) LoginModal: TemplateRef<any>;

  constructor(private modalService: NgbModal, private router: Router) {}

  async openModal() {
    this.modalOpen = true;
    this.modalService.open(this.LoginModal, {
      ariaLabelledBy: 'Login-Modal',
      centered: true,
      windowClass: 'theme-modal text-center'
    }).result.then((result) => {
      `Result ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }

  private getDismissReason(reason: ModalDismissReasons): string {
    if (reason === ModalDismissReasons.ESC) return 'by pressing ESC';
    if (reason === ModalDismissReasons.BACKDROP_CLICK) return 'by clicking on a backdrop';
    return `with: ${reason}`;
  }

  goToLogin() {
    this.modalService.dismissAll();
    this.router.navigateByUrl('/auth/login');
  }

  goToRegister() {
    this.modalService.dismissAll();
    this.router.navigateByUrl('/auth/register');
  }

  ngOnDestroy() {
    if (this.modalOpen) {
      this.modalService.dismissAll();
    }
  }
}
```

### `login-modal.component.html`

```html
<ng-template #loginModal let-modal>
    <div class="login-prompt-modal">
        <button type="button" class="lpm-close" (click)="modal.dismiss('Close')">
            <i class="ri-close-line"></i>
        </button>
        <div class="lpm-icon">
            <i class="ri-lock-line"></i>
        </div>
        <h3 class="lpm-title">Please log in to proceed to checkout</h3>
        <div class="lpm-actions">
            <button type="button" class="lpm-btn lpm-btn-login" (click)="goToLogin()">
                <i class="ri-login-circle-line"></i> Login
            </button>
            <button type="button" class="lpm-btn lpm-btn-register" (click)="goToRegister()">
                <i class="ri-user-add-line"></i> Register
            </button>
        </div>
    </div>
</ng-template>
```

### `login-modal.component.scss`

```scss
$gold: #C5A34E;   // change to your brand accent
$dark: #1A2518;   // change to your brand dark color

.login-prompt-modal {
  padding: 32px 28px;
  text-align: center;
  background: #fff;
  border-radius: 14px;
  position: relative;

  .lpm-close {
    position: absolute;
    top: 12px;
    right: 12px;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: none;
    background: #f5f5f5;
    color: #666;
    font-size: 18px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;

    &:hover { background: #eee; color: $dark; }
  }

  .lpm-icon {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: rgba($gold, 0.12);
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 16px;

    i { font-size: 28px; color: $gold; }
  }

  .lpm-title {
    font-family: 'Poppins', sans-serif;
    font-size: 16px;
    font-weight: 600;
    color: $dark;
    margin: 0 0 24px;
    line-height: 1.4;
  }

  .lpm-actions {
    display: flex;
    gap: 12px;
    justify-content: center;

    .lpm-btn {
      padding: 10px 28px;
      border-radius: 8px;
      font-family: 'Poppins', sans-serif;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      display: inline-flex;
      align-items: center;
      gap: 6px;

      i { font-size: 16px; }
    }

    .lpm-btn-login {
      background: $dark;
      color: #fff;
      border: none;

      &:hover { background: $gold; color: $dark; }
    }

    .lpm-btn-register {
      background: #fff;
      color: $dark;
      border: 1px solid #ddd;

      &:hover { border-color: $gold; color: $gold; }
    }
  }
}
```

---

## 2. Register in Shared Module

In `src/app/shared/shared.module.ts`:

```typescript
// 1. Import
import { LoginModalComponent } from './components/widgets/modal/login-modal/login-modal.component';

// 2. Add to declarations array
declarations: [
  ...
  LoginModalComponent,
  ...
]

// 3. Add to exports array (so other modules can use it)
exports: [
  ...
  LoginModalComponent,
  ...
]
```

---

## 3. The Reusable Guard Pattern

In **every component** where you need to guard an action, follow this pattern:

### Component TS

```typescript
import { ViewChild } from '@angular/core';
import { Store } from '@ngxs/store';
import { LoginModalComponent } from '<path-to>/modal/login-modal/login-modal.component';

export class YourComponent {

  @ViewChild("loginModal") loginModal: LoginModalComponent;

  constructor(private store: Store) {}

  // Auth check — adjust state path if yours differs
  get isAuthenticated(): boolean {
    return !!this.store.selectSnapshot(state => state.auth && state.auth.access_token);
  }

  // Guard pattern — apply before any sensitive action
  someProtectedAction() {
    if (!this.isAuthenticated) {
      this.loginModal?.openModal();
      return;
    }
    // ... normal logic here
  }
}
```

### Component HTML

Add `<app-login-modal #loginModal></app-login-modal>` at the bottom of the template (near the closing tag).

```html
<!-- existing template -->
<app-login-modal #loginModal></app-login-modal>
```

---

## 4. Places to Apply the Guard

### Product Card / Product Box

**File**: `src/app/shared/components/widgets/product-box/basic-product-box/basic-product-box.component.ts`

Wrap **Quick View**, **Wishlist toggle**, and **Add to Cart** with the auth check:

```typescript
@ViewChild("loginModal") loginModal: LoginModalComponent;

get isAuthenticated(): boolean {
  return !!this.store.selectSnapshot(state => state.auth && state.auth.access_token);
}

openQuickView(product: Product) {
  if (!this.isAuthenticated) { this.loginModal?.openModal(); return; }
  this.cartPopupModal.openModal(product);
}

addToCart(product: Product, qty: number) {
  if (!this.isAuthenticated) { this.loginModal?.openModal(); return; }
  // ... existing add-to-cart logic
}

addToWishlist(product: Product) {
  if (!this.isAuthenticated) { this.loginModal?.openModal(); return; }
  // ... existing wishlist logic
}
```

Template: change `(click)="cartPopupModal.openModal(product)"` → `(click)="openQuickView(product)"` on the Quick View icon, then append `<app-login-modal #loginModal></app-login-modal>` at the bottom.

### Product Cart Button (the "ADD" button)

**File**: `src/app/shared/components/widgets/product-box/widgets/product-cart-button/product-cart-button.component.ts`

```typescript
addToCart(product: Product, qty: number) {
  if (!this.isAuthenticated) { this.loginModal?.openModal(); return; }
  if (this.cartPopupModal) {
    this.cartPopupModal.openModal(product);
  }
}
```

### Product Hover Actions (eye / heart / compare icons)

**File**: `src/app/shared/components/widgets/product-box/widgets/product-hover-action/product-hover-action.component.ts`

```typescript
openQuickView() {
  if (!this.isAuthenticated) { this.loginModal?.openModal(); return; }
  this.productDetailModal.openModal();
}

addToWishlist(product: Product) {
  if (!this.isAuthenticated) { this.loginModal?.openModal(); return; }
  // ... existing logic
}
```

Template: change `(click)="productDetailModal.openModal()"` → `(click)="openQuickView()"`.

### Product Detail Page (Add to Cart + Buy Now + Wishlist)

**File**: `src/app/components/shop/product/product-details/widgets/product-contain/product-contain.component.ts`

```typescript
addToCart(product: Product, buyNow?: boolean) {
  if (!this.isAuthenticated) { this.loginModal?.openModal(); return; }
  // ... existing logic
}

addToWishlist(product: Product) {
  if (!this.isAuthenticated) { this.loginModal?.openModal(); return; }
  // ... existing logic
}
```

Append `<app-login-modal #loginModal></app-login-modal>` to the template.

---

## 5. Notes & Gotchas

- **Auth state path**: The check `state.auth && state.auth.access_token` assumes NGXS auth state shape. Adjust to your actual store path if different (e.g., `state.user.token` or whatever your auth state uses).

- **Why per-component, not a global guard**: Angular route guards run on navigation only — they cannot intercept button clicks on the same page. That's why each interactive component needs its own check.

- **Don't break the cart flow**: After a logged-out user adds to cart, normal e-commerce UX still lets them browse a guest cart in localStorage. The login modal is an upgrade prompt — block the *add* action when you specifically want to require auth before adding.

- **Modal stacking**: NgbModal handles overlay stacking automatically; calling `openModal()` while another modal is open is safe.

- **Use `?.` on `loginModal`**: The `@ViewChild` may not be initialized until after view init — the optional chain prevents errors during the first render.

- **Translate strings**: If your app uses `ngx-translate`, wrap user-facing text in `{{ '...' | translate }}` (e.g., the modal title and button labels).

---

## 6. Quick Checklist for a New Site

- [ ] Copy the 3 `login-modal.component.*` files into `shared/components/widgets/modal/login-modal/`
- [ ] Add `LoginModalComponent` to `shared.module.ts` (import, declarations, exports)
- [ ] Update your **brand colors** in `login-modal.component.scss` (`$gold`, `$dark`)
- [ ] Verify the `isAuthenticated` getter matches your actual auth store path
- [ ] Add the guard + `<app-login-modal #loginModal>` to:
  - [ ] Product card "Add" button
  - [ ] Product card Quick View icon
  - [ ] Product card Wishlist heart icon
  - [ ] Product detail page Add to Cart
  - [ ] Product detail page Buy Now
  - [ ] Product detail page Wishlist
- [ ] Build (`npm run build`) and test logged-out flow on each entry point
