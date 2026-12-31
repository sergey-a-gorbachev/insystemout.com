/* InSystemOut: вид полей Stripe. Передать в elementsOptions при создании checkout.
   Срезанные углы Stripe не поддерживает, поэтому внутри его блока поля прямые. */
export const isoStripe = {
  fonts: [{ cssSrc: 'https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;600&family=Tektur:wght@600&display=swap' }],
  appearance: {
    theme: 'flat',
    labels: 'above',
    variables: {
      fontFamily: '"Golos Text", system-ui, sans-serif',
      fontSizeBase: '18px',
      fontWeightMedium: '500',
      borderRadius: '0px',
      buttonExpressCheckoutBorderRadius: '0px',
      colorPrimary: '#0b0d12',
      colorBackground: '#ffffff',
      colorText: '#0b0d12',
      colorTextSecondary: '#46535e',
      colorTextPlaceholder: '#46535e',
      colorDanger: '#b3261e',
      gridRowSpacing: '20px',
      gridColumnSpacing: '16px'
    },
    rules: {
      '.Label': { fontWeight: '500', marginBottom: '8px' },
      '.Input': { padding: '18px 12px', border: '1px solid #5b6975', boxShadow: 'none' },
      '.Input:focus': { border: '1px solid #0b0d12', boxShadow: 'inset 0 -5px 0 #b03cff', outline: 'none' },
      '.Input--invalid': { border: '1px solid #b3261e', boxShadow: 'inset 0 -5px 0 #b3261e' },
      '.Tab': { border: '0', backgroundColor: '#cbd3d9', boxShadow: 'none' },
      '.Tab--selected': { backgroundColor: '#0b0d12', color: '#eef3f6' },
      '.TabLabel--selected': { color: '#eef3f6' },
      '.TabIcon--selected': { fill: '#eef3f6' },
      '.Error': { fontSize: '16px', fontWeight: '500' }
    }
  }
};
