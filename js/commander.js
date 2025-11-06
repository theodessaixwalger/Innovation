let currentStep = 1;
let orderData = {
  product: null,
  accessories: [],
  delivery: 'standard',
  total: 0
};

document.addEventListener('DOMContentLoaded', function() {
  initializeProductSelection();
  initializeAccessories();
  initializeDeliveryOptions();
  initializePaymentForm();
  updateSummary();
});

function nextStep(step) {
  if (!validateStep(currentStep)) {
    return;
  }

  document.getElementById(`step${currentStep}`).classList.remove('active');
  document.querySelector(`.step[data-step="${currentStep}"]`).classList.remove('active');
  document.querySelector(`.step[data-step="${currentStep}"]`).classList.add('completed');

  currentStep = step;
  document.getElementById(`step${currentStep}`).classList.add('active');
  document.querySelector(`.step[data-step="${currentStep}"]`).classList.add('active');

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function previousStep(step) {
  document.getElementById(`step${currentStep}`).classList.remove('active');
  document.querySelector(`.step[data-step="${currentStep}"]`).classList.remove('active');

  currentStep = step;
  document.getElementById(`step${currentStep}`).classList.add('active');
  document.querySelector(`.step[data-step="${currentStep}"]`).classList.add('active');
  document.querySelector(`.step[data-step="${currentStep}"]`).classList.remove('completed');

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function validateStep(step) {
  switch(step) {
    case 1:
      if (!orderData.product) {
        alert('Veuillez sélectionner un produit');
        return false;
      }
      return true;
    
    case 2:
      const form = document.getElementById('deliveryForm');
      if (!form.checkValidity()) {
        form.reportValidity();
        return false;
      }
      orderData.delivery = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value,
        postalCode: document.getElementById('postalCode').value,
        city: document.getElementById('city').value,
        country: document.getElementById('country').value,
        shippingMethod: document.querySelector('input[name="delivery"]:checked').value
      };
      return true;
    
    case 3:
      return true;
    
    default:
      return true;
  }
}

function initializeProductSelection() {
  const productOptions = document.querySelectorAll('.product-option input[type="radio"]');
  
  productOptions.forEach(option => {
    option.addEventListener('change', function() {
      const productCard = this.closest('.product-option');
      const productName = this.value;
      const productPrice = parseInt(productCard.dataset.price);
      
      orderData.product = {
        name: productName,
        price: productPrice,
        image: productCard.querySelector('img').src
      };
      
      updateSummary();
    });
  });
}

function initializeAccessories() {
  const accessories = document.querySelectorAll('.accessory-item input[type="checkbox"]');
  
  accessories.forEach(accessory => {
    accessory.addEventListener('change', function() {
      const accessoryName = this.value;
      const accessoryPrice = parseInt(this.dataset.price);
      const accessoryLabel = this.parentElement.querySelector('h4').textContent;
      
      if (this.checked) {
        orderData.accessories.push({
          name: accessoryName,
          label: accessoryLabel,
          price: accessoryPrice
        });
      } else {
        orderData.accessories = orderData.accessories.filter(
          item => item.name !== accessoryName
        );
      }
      
      updateSummary();
    });
  });
}

function initializeDeliveryOptions() {
  const deliveryOptions = document.querySelectorAll('input[name="delivery"]');
  
  deliveryOptions.forEach(option => {
    option.addEventListener('change', function() {
      orderData.deliveryPrice = parseInt(this.dataset.price);
      updateSummary();
    });
  });
}

function initializePaymentForm() {
  const cardNumber = document.getElementById('cardNumber');
  if (cardNumber) {
    cardNumber.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\s/g, '');
      let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
      e.target.value = formattedValue;
    });
  }

  const expiry = document.getElementById('expiry');
  if (expiry) {
    expiry.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
      }
      e.target.value = value;
    });
  }

  const cvv = document.getElementById('cvv');
  if (cvv) {
    cvv.addEventListener('input', function(e) {
      e.target.value = e.target.value.replace(/\D/g, '');
    });
  }
}

function updateSummary() {
  const selectedProduct = document.getElementById('selectedProduct');
  if (orderData.product) {
    selectedProduct.innerHTML = `
      <div class="summary-product-item">
        <div class="summary-product-image">
          <img src="${orderData.product.image}" alt="${orderData.product.name}" />
        </div>
        <div class="summary-product-info">
          <h4>${orderData.product.name}</h4>
          <p>${orderData.product.price}€</p>
        </div>
      </div>
    `;
  } else {
    selectedProduct.innerHTML = '<p class="summary-empty">Sélectionnez un produit</p>';
  }

  const selectedAccessories = document.getElementById('selectedAccessories');
  if (orderData.accessories.length > 0) {
    selectedAccessories.innerHTML = orderData.accessories.map(acc => `
      <div class="summary-accessory">
        <span>${acc.label}</span>
        <span>${acc.price}€</span>
      </div>
    `).join('');
  } else {
    selectedAccessories.innerHTML = '';
  }

  const subtotal = (orderData.product?.price || 0) + 
                   orderData.accessories.reduce((sum, acc) => sum + acc.price, 0);
  const deliveryCost = orderData.deliveryPrice || 0;
  const discount = orderData.discount || 0;
  const total = subtotal + deliveryCost - discount;

  document.getElementById('subtotal').textContent = `${subtotal}€`;
  document.getElementById('deliveryCost').textContent = deliveryCost === 0 ? 'Gratuit' : `${deliveryCost}€`;
  document.getElementById('total').textContent = `${total}€`;

  if (discount > 0) {
    document.getElementById('discountLine').style.display = 'flex';
    document.getElementById('discount').textContent = `-${discount}€`;
  } else {
    document.getElementById('discountLine').style.display = 'none';
  }

  orderData.total = total;
}

function applyPromo() {
  const promoCode = document.getElementById('promoCode').value.toUpperCase();
  const validCodes = {
    'EMMEA10': 0.10,
    'WELCOME20': 0.20,
    'FIRST50': 50
  };

  if (validCodes[promoCode]) {
    const subtotal = (orderData.product?.price || 0) + 
                     orderData.accessories.reduce((sum, acc) => sum + acc.price, 0);
    
    if (typeof validCodes[promoCode] === 'number' && validCodes[promoCode] < 1) {
      orderData.discount = Math.round(subtotal * validCodes[promoCode]);
    } else {
      orderData.discount = validCodes[promoCode];
    }

    updateSummary();
    showNotification('Code promo appliqué avec succès !', 'success');
  } else {
    showNotification('Code promo invalide', 'error');
  }
}

function submitOrder() {
  const paymentForm = document.getElementById('paymentForm');
  const termsCheckbox = document.getElementById('terms');

  if (!paymentForm.checkValidity()) {
    paymentForm.reportValidity();
    return;
  }

  if (!termsCheckbox.checked) {
    alert('Veuillez accepter les conditions générales de vente');
    return;
  }

  showLoadingButton();

  setTimeout(() => {
    const orderNumber = 'EMMEA' + Date.now().toString().slice(-8);
    document.getElementById('orderNumber').textContent = orderNumber;
    document.getElementById('successModal').classList.add('active');
    
    console.log('Commande envoyée:', {
      ...orderData,
      orderNumber: orderNumber,
      date: new Date().toISOString()
    });
  }, 2000);
}

function showLoadingButton() {
  const btn = document.querySelector('.btn-submit');
  btn.disabled = true;
  btn.innerHTML = '<span class="btn-text">Traitement en cours...</span> <span class="loader"></span>';
}

function closeModal() {
  document.getElementById('successModal').classList.remove('active');
  window.location.href = 'index.html';
}

function showNotification(message, type) {
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 100px;
    right: 20px;
    background: ${type === 'success' ? 'var(--success)' : 'var(--error)'};
    color: white;
    padding: 15px 25px;
    border-radius: 10px;
    font-weight: 600;
    z-index: 3000;
    animation: slideInRight 0.3s ease;
  `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = 'slideOutRight 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

const style = document.createElement('style');
style.textContent = `
  @keyframes slideInRight {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOutRight {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }

  .loader {
    width: 16px;
    height: 16px;
    border: 2px solid var(--dark);
    border-top-color: transparent;
    border-radius: 50%;
    animation: spin 0.6s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;
document.head.appendChild(style);
