// Catalogue of companies students can apply to. Openings are generated from these
// (see data/catalogue.js) — they are sample postings for the demo, not live job ads.
// Format: name | sector | headquarters in India | website | size
const RAW = `
Google|Product|Bengaluru|google.com|10000+
Microsoft|Product|Hyderabad|microsoft.com|10000+
Amazon|E-commerce|Bengaluru|amazon.com|10000+
Apple|Product|Hyderabad|apple.com|10000+
Meta|Product|Gurugram|meta.com|10000+
Adobe|Product|Noida|adobe.com|10000+
Salesforce|SaaS|Hyderabad|salesforce.com|10000+
Oracle|Product|Bengaluru|oracle.com|10000+
SAP Labs|SaaS|Bengaluru|sap.com|10000+
Intuit|Fintech|Bengaluru|intuit.com|10000+
Atlassian|SaaS|Bengaluru|atlassian.com|5000-10000
Uber|Product|Bengaluru|uber.com|10000+
LinkedIn|Product|Bengaluru|linkedin.com|10000+
Walmart Global Tech|E-commerce|Bengaluru|walmart.com|10000+
Cisco|Networking|Bengaluru|cisco.com|10000+
IBM|IT Services|Bengaluru|ibm.com|10000+
ServiceNow|SaaS|Hyderabad|servicenow.com|10000+
Workday|SaaS|Pune|workday.com|10000+
Databricks|Data & AI|Bengaluru|databricks.com|5000-10000
Snowflake|Data & AI|Pune|snowflake.com|5000-10000
MongoDB|SaaS|Gurugram|mongodb.com|1000-5000
Twilio|SaaS|Bengaluru|twilio.com|5000-10000
Expedia Group|Product|Gurugram|expediagroup.com|10000+
Rippling|SaaS|Bengaluru|rippling.com|1000-5000
Nvidia|Semiconductors|Bengaluru|nvidia.com|10000+
Qualcomm|Semiconductors|Hyderabad|qualcomm.com|10000+
Intel|Semiconductors|Bengaluru|intel.com|10000+
AMD|Semiconductors|Hyderabad|amd.com|10000+
Texas Instruments|Semiconductors|Bengaluru|ti.com|10000+
Samsung R&D|Product|Bengaluru|samsung.com|10000+
Micron|Semiconductors|Hyderabad|micron.com|10000+
Western Digital|Semiconductors|Bengaluru|westerndigital.com|10000+
Synopsys|Semiconductors|Bengaluru|synopsys.com|10000+
Cadence|Semiconductors|Noida|cadence.com|10000+
Analog Devices|Semiconductors|Bengaluru|analog.com|10000+
NXP Semiconductors|Semiconductors|Noida|nxp.com|10000+
Infineon|Semiconductors|Bengaluru|infineon.com|10000+
MediaTek|Semiconductors|Bengaluru|mediatek.com|10000+
Dell Technologies|Hardware|Bengaluru|dell.com|10000+
HP|Hardware|Bengaluru|hp.com|10000+
Arista Networks|Networking|Bengaluru|arista.com|1000-5000
Nutanix|SaaS|Bengaluru|nutanix.com|5000-10000
Rubrik|SaaS|Bengaluru|rubrik.com|1000-5000
Cohesity|SaaS|Bengaluru|cohesity.com|1000-5000
Commvault|SaaS|Hyderabad|commvault.com|1000-5000
Zscaler|Cybersecurity|Bengaluru|zscaler.com|5000-10000
Palo Alto Networks|Cybersecurity|Bengaluru|paloaltonetworks.com|10000+
CrowdStrike|Cybersecurity|Pune|crowdstrike.com|5000-10000
Goldman Sachs|Banking|Bengaluru|goldmansachs.com|10000+
JPMorgan Chase|Banking|Mumbai|jpmorganchase.com|10000+
Morgan Stanley|Banking|Mumbai|morganstanley.com|10000+
Deutsche Bank|Banking|Pune|db.com|10000+
Barclays|Banking|Pune|barclays.com|10000+
American Express|Fintech|Gurugram|americanexpress.com|10000+
Visa|Fintech|Bengaluru|visa.com|10000+
Mastercard|Fintech|Pune|mastercard.com|10000+
PayPal|Fintech|Chennai|paypal.com|10000+
Stripe|Fintech|Bengaluru|stripe.com|5000-10000
D. E. Shaw|Quant|Hyderabad|deshaw.com|1000-5000
Tower Research Capital|Quant|Gurugram|tower-research.com|1000-5000
Optiver|Quant|Mumbai|optiver.com|1000-5000
Arcesium|Fintech|Hyderabad|arcesium.com|1000-5000
Razorpay|Fintech|Bengaluru|razorpay.com|1000-5000
PhonePe|Fintech|Bengaluru|phonepe.com|5000-10000
Paytm|Fintech|Noida|paytm.com|10000+
CRED|Fintech|Bengaluru|cred.club|500-1000
Zerodha|Fintech|Bengaluru|zerodha.com|1000-5000
Groww|Fintech|Bengaluru|groww.in|1000-5000
Juspay|Fintech|Bengaluru|juspay.in|500-1000
Navi|Fintech|Bengaluru|navi.com|1000-5000
Zeta|Fintech|Bengaluru|zeta.tech|1000-5000
Flipkart|E-commerce|Bengaluru|flipkart.com|10000+
Myntra|E-commerce|Bengaluru|myntra.com|1000-5000
Meesho|E-commerce|Bengaluru|meesho.com|1000-5000
Swiggy|Consumer Tech|Bengaluru|swiggy.com|5000-10000
Zomato|Consumer Tech|Gurugram|zomato.com|5000-10000
Zepto|Consumer Tech|Mumbai|zeptonow.com|1000-5000
Nykaa|E-commerce|Mumbai|nykaa.com|1000-5000
MakeMyTrip|Consumer Tech|Gurugram|makemytrip.com|1000-5000
Dream11|Gaming|Mumbai|dream11.com|1000-5000
Ola|Consumer Tech|Bengaluru|olacabs.com|5000-10000
Rapido|Consumer Tech|Bengaluru|rapido.bike|1000-5000
ShareChat|Consumer Tech|Bengaluru|sharechat.com|1000-5000
InMobi|Product|Bengaluru|inmobi.com|1000-5000
Media.net|Product|Mumbai|media.net|1000-5000
Sprinklr|SaaS|Gurugram|sprinklr.com|1000-5000
Freshworks|SaaS|Chennai|freshworks.com|5000-10000
Zoho|SaaS|Chennai|zoho.com|10000+
Postman|SaaS|Bengaluru|postman.com|500-1000
BrowserStack|SaaS|Mumbai|browserstack.com|1000-5000
Chargebee|SaaS|Chennai|chargebee.com|1000-5000
Druva|SaaS|Pune|druva.com|1000-5000
Atlan|Data & AI|Remote|atlan.com|500-1000
Unacademy|Edtech|Bengaluru|unacademy.com|1000-5000
Physics Wallah|Edtech|Noida|pw.live|5000-10000
upGrad|Edtech|Mumbai|upgrad.com|1000-5000
Practo|Healthtech|Bengaluru|practo.com|1000-5000
PharmEasy|Healthtech|Mumbai|pharmeasy.in|1000-5000
Delhivery|Logistics|Gurugram|delhivery.com|10000+
Shiprocket|Logistics|Gurugram|shiprocket.in|1000-5000
Fractal Analytics|Data & AI|Mumbai|fractal.ai|1000-5000
Tiger Analytics|Data & AI|Chennai|tigeranalytics.com|1000-5000
LatentView Analytics|Data & AI|Chennai|latentview.com|1000-5000
Mu Sigma|Data & AI|Bengaluru|mu-sigma.com|1000-5000
ZS Associates|Consulting|Pune|zs.com|10000+
Tata Consultancy Services|IT Services|Mumbai|tcs.com|10000+
Infosys|IT Services|Bengaluru|infosys.com|10000+
Wipro|IT Services|Bengaluru|wipro.com|10000+
HCLTech|IT Services|Noida|hcltech.com|10000+
Tech Mahindra|IT Services|Pune|techmahindra.com|10000+
Cognizant|IT Services|Chennai|cognizant.com|10000+
Accenture|Consulting|Bengaluru|accenture.com|10000+
Capgemini|IT Services|Mumbai|capgemini.com|10000+
LTIMindtree|IT Services|Mumbai|ltimindtree.com|10000+
Persistent Systems|IT Services|Pune|persistent.com|10000+
Mphasis|IT Services|Bengaluru|mphasis.com|10000+
Thoughtworks|IT Services|Pune|thoughtworks.com|10000+
Publicis Sapient|IT Services|Gurugram|publicissapient.com|10000+
Deloitte|Consulting|Hyderabad|deloitte.com|10000+
EY|Consulting|Bengaluru|ey.com|10000+
PwC|Consulting|Kolkata|pwc.com|10000+
KPMG|Consulting|Gurugram|kpmg.com|10000+
Reliance Jio|Telecom|Mumbai|jio.com|10000+
Bharti Airtel|Telecom|Gurugram|airtel.in|10000+
Tata Motors|Automotive|Pune|tatamotors.com|10000+
Mahindra & Mahindra|Automotive|Chennai|mahindra.com|10000+
Maruti Suzuki|Automotive|Gurugram|marutisuzuki.com|10000+
Ather Energy|Automotive|Bengaluru|atherenergy.com|1000-5000
Ola Electric|Automotive|Bengaluru|olaelectric.com|1000-5000
Bosch|Core Engineering|Coimbatore|bosch.com|10000+
Siemens|Core Engineering|Mumbai|siemens.com|10000+
ABB|Core Engineering|Bengaluru|abb.com|10000+
Honeywell|Core Engineering|Bengaluru|honeywell.com|10000+
GE Aerospace|Core Engineering|Bengaluru|geaerospace.com|10000+
Airbus|Core Engineering|Bengaluru|airbus.com|10000+
Larsen & Toubro|Core Engineering|Chennai|larsentoubro.com|10000+
Tata Steel|Core Engineering|Jamshedpur|tatasteel.com|10000+
Shell|Energy|Bengaluru|shell.com|10000+
SLB|Energy|Pune|slb.com|10000+
Hindustan Unilever|FMCG|Mumbai|hul.co.in|10000+
ITC|FMCG|Kolkata|itcportal.com|10000+
Asian Paints|FMCG|Mumbai|asianpaints.com|5000-10000
`;

export const COMPANIES = RAW.trim()
  .split('\n')
  .map((line) => {
    const [name, sector, hq, website, size] = line.split('|');
    const slug = name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return { slug, name, sector, hq, website: `https://${website}`, size };
  });
