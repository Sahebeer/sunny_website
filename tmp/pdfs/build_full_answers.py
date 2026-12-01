from html.parser import HTMLParser
import re, zlib, os, math

SRC = '/Users/sahebjotsb/Documents/sunny_webpage/tmp/pdfs/answers.html'
OUT = '/Users/sahebjotsb/Documents/sunny_webpage/Environmental_Management_Module_6_Exam_Answers.pdf'
W, H = 595.28, 841.89
LEFT, RIGHT, TOP, BOTTOM = 42, 42, 38, 38
PAGE_W = W - LEFT - RIGHT
HELVETICA = {" ":278,"!":278,'"':355,"#":556,"$":556,"%":889,"&":667,"'":191,"(":333,")":333,"*":389,"+":584,",":278,"-":333,".":278,"/":278,"0":556,"1":556,"2":556,"3":556,"4":556,"5":556,"6":556,"7":556,"8":556,"9":556,":":278,";":278,"<":584,"=":584,">":584,"?":556,"@":1015,"A":667,"B":667,"C":722,"D":722,"E":667,"F":611,"G":778,"H":722,"I":278,"J":500,"K":667,"L":556,"M":833,"N":722,"O":778,"P":667,"Q":778,"R":722,"S":667,"T":611,"U":722,"V":667,"W":944,"X":667,"Y":667,"Z":611,"[":278,"\\":278,"]":278,"^":469,"_":556,"`":333,"a":556,"b":556,"c":500,"d":556,"e":556,"f":278,"g":556,"h":556,"i":222,"j":222,"k":500,"l":222,"m":833,"n":556,"o":556,"p":556,"q":556,"r":333,"s":500,"t":278,"u":556,"v":500,"w":722,"x":500,"y":500,"z":500,"{":334,"|":260,"}":334,"~":584}
HELVETICA_BOLD = {**HELVETICA,"!":333,'"':474,"#":556,"$":556,"%":889,"&":722,"'":238,"(":333,")":333,"*":389,"+":584,",":278,"-":333,".":278,"/":278,"0":556,"1":556,"2":556,"3":556,"4":556,"5":556,"6":556,"7":556,"8":556,"9":556,":":333,";":333,"?":611,"@":975,"A":722,"B":667,"C":722,"D":722,"E":667,"F":611,"G":778,"H":722,"I":278,"J":556,"K":722,"L":611,"M":833,"N":722,"O":778,"P":667,"Q":778,"R":722,"S":667,"T":611,"U":722,"V":667,"W":944,"X":667,"Y":667,"Z":611,"a":556,"b":611,"c":556,"d":611,"e":556,"f":333,"g":611,"h":611,"i":278,"j":278,"k":556,"l":278,"m":889,"n":611,"o":611,"p":611,"q":611,"r":389,"s":556,"t":333,"u":611,"v":556,"w":778,"x":556,"y":556,"z":500}

def text_width(text,size,bold=False):
    widths=HELVETICA_BOLD if bold else HELVETICA
    return sum(widths.get(c,556) for c in ascii_text(text))*size/1000

EXTRA = {
1: "The laws work as a connected control system. Consent conditions translate standards into site-specific limits, while inspections and laboratory samples provide evidence of performance. The Water and Air Acts rely on Central and State Pollution Control Boards for monitoring and enforcement; the Environment (Protection) Act gives the Central Government wider coordinating and direction-making powers. Forest diversion is a separate land-use decision and does not replace pollution consent. At a hazardous-process factory, environmental compliance must operate alongside worker-safety duties such as safe equipment, training, sanitation and emergency safeguards. Effective implementation therefore needs clear permits, accurate records, independent sampling, public complaints and timely corrective action. A written law alone cannot prevent harm if violations are not detected or consequences are not applied.",
2: "TQM and TQEM are preventive systems: they build quality into the process instead of depending on final inspection or end-of-pipe cleanup. Leadership establishes the policy, provides time and resources, and makes responsibilities clear. Employees closest to a process often identify leaks, excess material use or unstable operations first, so participation matters. Indicators should be normalized to production, for example litres of water per tonne or kilograms of waste per batch; this distinguishes real improvement from a simple fall in output. A team then compares results with a target, investigates the cause of variation, changes the process and checks whether the change worked. TQEM extends this continual-improvement logic to environmental aspects while retaining TQM's concern for reliable outputs and stakeholder needs.",
3: "ISO 14001 gives an organization a repeatable management framework rather than a ready-made environmental performance level. The plant determines which activities it can control or influence, which impacts are significant, and which legal or other requirements apply. Objectives need an owner, a measure, a deadline and resources; operational controls then describe the required method for routine and abnormal conditions. In the textile case, a verified reduction in freshwater per kilogram of fabric, stable effluent-treatment results and fewer chemical-dosing errors would provide evidence of improvement. Internal audits test whether the system is followed, and management review decides whether resources or objectives must change. Certification can strengthen discipline and market confidence, but it covers only the audited scope and cannot replace regulatory permits, truthful measurement or actual pollution prevention.",
4: "AI is useful because weather data are large, spatially distributed and time-dependent. A prediction is only as sound as its input: station units, timestamps, locations and sensor faults must be checked before model training. Historical input windows are paired with later observed conditions, and the data are divided by time so that future observations do not leak into training. Convolutional models can learn spatial patterns from radar or satellite grids; temporal models can track how those patterns evolve; tree-based models can correct a forecast bias for a local district. Performance should be reported for different lead times and events, not only as one average score. Rare cyclones or extreme rainfall require uncertainty estimates and expert review. AI therefore supplements physical forecasting and meteorological judgement rather than replacing them.",
5: "CSR is the broader responsibility to workers, communities, customers and society; CER makes environmental duties concrete in company decisions and operations. A credible programme starts with stakeholder needs and a baseline, sets measurable outcomes, assigns responsibility and reports results. Under India's Companies Act framework, applicable companies must meet prescribed CSR obligations, but expenditure should be selected and reviewed for its outcomes. CER should first avoid and reduce impacts at source: redesign a process, use less material or energy, substitute a hazardous input, prevent leaks and reuse water. Recycling and recovery follow; treatment controls residual emissions, and monitoring checks whether controls remain effective. For example, a manufacturer can report water intensity, energy intensity, waste recovered and effluent compliance together. Community projects cannot offset continuing pollution or unsafe practices at the company's own facilities.",
6: "Planning and regulation are complementary. Planning asks where development should occur, which resources are available, what cumulative pressures a river or airshed can bear, and which communities are most exposed. Regulation turns that plan into enforceable conditions: standards, consents, inspections, sampling, directions and penalties where authorized. Consider a proposed industrial cluster near a river. Government first assesses existing water quality, domestic and ecological needs, other users and cumulative pollutant loads. It can select a suitable site, require common treatment capacity and establish monitoring points. The State Pollution Control Board then sets consent conditions for individual units and the treatment facility, verifies discharge samples and records, investigates complaints and requires correction when limits are breached. Monitoring results should feed back into budgets and planning. Public data and defined responsibilities reduce gaps between policy and implementation.",
7: "Every ecosystem has a species composition, physical setting and exchanges of energy and matter. Terrestrial ecosystems include forests, grasslands, deserts and tundra; aquatic ecosystems include freshwater bodies and marine systems, with wetlands forming important transition zones. Temperature, rainfall, soil, salinity, depth and light determine which organisms can persist. A forest is vertically layered: canopy, understory, shrub and herb layers, plus the soil community. Tropical evergreen forests remain wet and multilayered; deciduous forests shed leaves in a dry season; thorn forests are adapted to low rainfall; montane forests change with altitude; mangroves tolerate saline, waterlogged coasts. In each, producers capture solar energy, consumers transfer it and decomposers return nutrients. Forest types differ in structure and species, so management should match local conditions and protect habitat, soil, water and community use.",
8: "Deforestation also fragments remaining forest into smaller, isolated patches. Populations may become too small to reproduce, migration routes are cut and edge conditions become hotter, drier and more vulnerable to fire. Canopy and root loss exposes soil to rain and wind; sediment can then reduce river and reservoir capacity. Reduced interception and infiltration increase rapid runoff, while loss of evapotranspiration can change local moisture and rainfall patterns. The resulting carbon emissions arise from burning, decay and disturbance of soil carbon, while fewer trees remain to absorb carbon dioxide. Remedies should follow a hierarchy: avoid conversion of intact forest, enforce land-use rules, secure community participation and rights, reduce demand for products linked to illegal clearing, and restore degraded sites with diverse native species. Restoration helps, but cannot quickly recreate an old forest's full structure and biodiversity.",
9: "The two events differed in hazard but reveal a common systems failure. At Chernobyl, a turbine rundown experiment was conducted under unstable reactor conditions; safety provisions were disabled and operating rules were violated. The RBMK design characteristics contributed to a rapid power excursion, explosions and a graphite fire that spread radioactive material. At Bhopal, water contact in an MIC storage tank initiated an uncontrolled exothermic reaction; rising heat and pressure released toxic gas into a densely populated area. Investigations have debated the precise water-entry path, so it is safer to distinguish the initiating event from the wider failures in maintenance, safeguards, staffing and warning. The consequences included deaths and acute injuries, long-term health effects, evacuation or displacement, contamination and economic loss. Prevention needs inherently safer design, reduced inventories, independent alarms and shutdown systems, maintenance, trained operators, land-use controls and community emergency plans.",
10: "The cycle is continuous, not a one-time sequence. In Plan, an organization establishes a baseline and decides what matters most using environmental aspects, impacts, compliance duties, risks and opportunities. Objectives should be measurable and supported by an action plan. In Do, people receive roles, competence and awareness; documents and operating controls guide significant activities, and emergency procedures address foreseeable incidents. In Check, monitoring compares actual performance with the plan, instruments are maintained, legal compliance is evaluated, incidents are recorded and internal auditors test the system. In Act, management corrects nonconformities, investigates root causes, prevents recurrence and reviews whether policy, targets or resources must change. For a chemical store, inspection results may reveal a damaged bund; repair, retraining and a revised inspection frequency close the loop. PDCA turns environmental policy into documented work and verified improvement.",
11: "The trophic position describes how an organism obtains energy, not a permanent label for every species: omnivores can feed at more than one level. A grazing chain follows living producers, while a detritus chain begins with dead leaves, remains or waste and is processed by detritivores and decomposers. At each transfer, organisms use much of the acquired energy for respiration, movement and maintenance; only part becomes biomass available to the next consumer. Nutrients behave differently from energy: minerals can cycle through organisms, soil and water, while energy flows through and is ultimately dissipated as heat. A food web is more realistic because a species can have several prey and predators. Alternative food sources may buffer a population against one loss, but connected pathways also allow disturbances, such as pesticide impacts on insects, to affect predators and other consumers.",
12: "The three pyramids answer different questions and must be labelled with their units. A number pyramid counts individuals at each trophic level; it can be inverted where one large producer, such as a tree, supports many herbivores or parasites. A biomass pyramid compares standing dry mass per unit area (or volume) at one time. It is commonly upright on land, but may be inverted in aquatic systems because phytoplankton reproduce rapidly and have low standing biomass while supporting a larger, longer-lived consumer biomass. An energy pyramid measures energy transferred per unit area per unit time and remains upright: organisms use energy for metabolism, and heat is lost at each transfer. Thus an inverted number or biomass pyramid does not mean that energy increases upward. Pyramids are useful summaries of ecosystem structure and productivity, but simplify food webs, seasonal changes and decomposer pathways.",
13: "Global concerns are linked: fossil-fuel use and forest loss contribute to climate change, pollution pressures biodiversity, and damaged ecosystems weaken food, water and livelihood security. Climate change increases heat extremes, alters rainfall and raises sea level. Ozone depletion increases UV exposure; acid deposition damages soils, waters, forests and materials. Hazardous waste can cross borders and persist, while industrial and nuclear accidents may create long-lived contamination. Biodiversity loss reduces genetic, species and ecosystem diversity and can weaken pollination, water purification and climate regulation. These burdens are unequal: communities with fewer resources often face higher exposure and have less capacity to adapt. Responses include cleaner energy, pollution prevention, safe chemical and waste management, habitat conservation, monitoring, early warning and international cooperation. Global agreements are effective only when translated into domestic rules, finance, enforcement and local action.",
14: "Ozone depletion increases biologically harmful UV-B at Earth's surface. In people it raises the risk of skin cancers, cataracts and corneal injury, damages DNA and can suppress immune responses. Plants may show reduced photosynthesis, growth and productivity; sensitive phytoplankton and aquatic larvae can be harmed, disrupting food webs. UV also accelerates breakdown of plastics, paints and other materials. AI can help monitor heat waves through a linked workflow: ingest station and satellite observations; check missing or faulty measurements; combine temperature, humidity, wind, soil moisture, urban form and vulnerability data; estimate heat indices or local probabilities; validate forecasts and communicate warnings. GIS layers can identify exposed older people, outdoor workers, informal housing and places with limited cooling. Forecast thresholds should be locally validated, uncertainty shown and advice reviewed by meteorological and health authorities. AI is decision support, not an official warning authority.",
15: "The idea combines three linked dimensions: economic activity must remain viable, social benefits and risks must be shared fairly, and environmental systems must retain the resources and functions on which future welfare depends. Intergenerational equity protects future options; intragenerational equity addresses unequal access today. Precaution is appropriate where potential harm is serious and evidence is incomplete, while polluter-pays assigns prevention and remediation costs to the responsible party. Modern challenges include poverty, unequal access to clean energy and sanitation, rising consumption, climate change, biodiversity loss, water stress, food insecurity, urbanization and waste. These problems interact: drought can reduce crops and income, increase migration and deepen inequality. Sustainable development therefore requires integrated planning, resource efficiency, clean technology, resilient infrastructure, participation and indicators that measure environmental and social outcomes as well as economic growth.",
16: "The Protocol operationalized the UNFCCC principle of common but differentiated responsibilities: developed countries accepted quantified targets in the first commitment period because of their historical emissions and greater capacity. Parties used inventories, reporting, review and compliance rules to track progress. The flexibility mechanisms were emissions trading, Joint Implementation and the Clean Development Mechanism; the CDM could generate credits from qualifying projects in developing countries. These mechanisms lowered compliance costs and directed some finance and technology toward projects such as renewable energy. However, credits depended on credible baselines and additionality: a project should reduce emissions beyond what would have happened anyway. Limited participation, the absence of comparable binding targets for major emerging economies in the first period and modest ambition constrained total coverage. Kyoto established accounting and market institutions but did not by itself deliver the scale of reductions needed to stabilize climate change.",
17: "NEP 2006 is a guiding policy framework rather than a standalone statute. It recognizes that ecological resources support livelihoods and that environmental concerns must be integrated into decisions in energy, industry, agriculture, transport and land use. Its approach combines conservation of critical resources, prevention and cleaner production, efficient use, public participation, transparency, research and institutional capacity. Economic instruments such as polluter-pays can complement standards and enforcement, while assessment and monitoring help identify impacts before they become difficult to reverse. A strength is its integrated view of environmental quality and human well-being. Its central challenge is delivery: policy goals require budgets, trained staff, reliable data, coordination among agencies, meaningful consultation and consistent enforcement under applicable laws. Progress should be judged by measurable outcomes—such as cleaner air and water, healthier ecosystems and protected livelihoods—not by policy statements alone.",
18: "India's energy challenge is to provide reliable, affordable energy while reducing local pollution and greenhouse-gas emissions. Coal remains a major source of firm electricity, but mining, ash and combustion have environmental and health costs. Solar and wind capacity have expanded, supported by hydropower, bioenergy and other non-fossil sources. Installed capacity is the rated maximum output of equipment; generation is the electricity actually produced over time. A capacity share therefore cannot be presented as the same percentage of electricity generated, because solar and wind output varies with weather and time of day. A practical transition needs transmission lines, forecasting, storage, flexible generation, demand response and stronger distribution systems. It must also consider land, finance, mineral supply, imports and workers in fossil-fuel regions. Efficiency lowers the amount of new supply required, while diversified sources and grid flexibility improve reliability.",
19: "Greenpeace's method combines investigation with public campaigning. Activists document an environmental threat, communicate evidence, use peaceful direct action to attract attention and press governments or companies to change policy or practice. Research and public education help turn a local incident into a wider public issue. The movement's early action against a US nuclear test near Amchitka in 1971 is a well-known example. Greenpeace states that it maintains independence from government and corporate funding. Environmental campaigns can broaden participation, reveal information and increase pressure for stronger rules; they complement scientists, regulators and affected communities. They should still be evaluated critically: claims need sound evidence, trade-offs should be represented fairly, and campaigns should not ignore local livelihoods or the legal process. A campaign's value is best assessed by durable environmental outcomes and accountability, not publicity alone.",
20: "An effective management cycle begins before damage occurs. Baseline studies and impact assessment identify sensitive resources, affected communities and significant risks. The organization then sets policy, legal duties, objectives and indicators; plans are translated into roles, training, procurement rules, operating controls and emergency procedures. Monitoring and audits compare actual results with targets, and management review funds corrective action and continual improvement. In government this includes land-use planning, standards, permits, protected areas and restoration. In industry it includes cleaner production, energy and water audits, emissions treatment, waste management and chemical safety. In agriculture it includes soil conservation, efficient irrigation and nutrient control. In cities it includes wastewater treatment, waste segregation, transport, green space and air monitoring. Environmental management matters because prevention is usually less costly than cleanup, and healthy ecosystems underpin health, livelihoods and economic activity.",
}

EXTRA2 = {
1: "In practice, the regulator uses records and inspection findings to identify repeated failures, while the operator must correct the cause and prevent recurrence. A useful compliance record links each consent condition to a responsible person, a measurement method and a review date. This makes the legal duty verifiable and helps management distinguish an isolated incident from a systemic control weakness.",
2: "A useful improvement project has a defined problem, a baseline, a target and a follow-up measure. If a plant's water use rises, the team can compare process lines, inspect leaks and operating practices, then test one change before standardizing it. This makes quality improvement evidence-based and prevents a claimed environmental gain from being confused with lower production or a temporary fluctuation.",
3: "The EMS also controls information: employees need current procedures, contractors need relevant site rules and decision-makers need reliable performance data. When a nonconformity occurs, the organization records it, contains the immediate problem, identifies why it happened and checks whether corrective action was effective. This connects certification requirements to day-to-day behaviour and helps prevent the same failure from recurring.",
4: "For a heatwave, the model can combine forecast maximum temperature with humidity and overnight minimum temperature, then estimate which districts may cross a locally defined threshold. The warning becomes more useful when it also reflects population exposure and service capacity. Forecast quality should be checked after each event, including false alarms and missed events, so thresholds and models can be improved without weakening public trust.",
5: "A practical CER programme uses a hierarchy: avoid sensitive locations, reduce material and energy demand, substitute safer inputs, reuse and recover where suitable, then treat remaining pollution. Indicators should cover both operational sites and important supply-chain impacts. Public reporting is stronger when it gives a baseline, boundary, method and trend; this allows communities and managers to judge whether resource conservation is real and sustained.",
6: "Government also coordinates information and participation: scientific agencies provide evidence, local bodies understand service needs, and affected residents can identify impacts that a desk study misses. Plans should include monitoring budgets and a responsible authority, not only a target. If results show poor water quality despite permits, the government can review combined loads, treatment capacity and siting decisions rather than treating every source in isolation.",
7: "Ecosystems can also be described as natural or artificial, and as self-sustaining or dependent on continuing human inputs. Their boundaries are chosen for study, but matter and organisms may move across them. A forest catchment, for example, is linked to streams and settlements downstream. Protecting only individual trees without maintaining soil, water, decomposers and connected habitat would therefore miss important ecosystem relationships.",
8: "The damage is not limited to the cleared site: sediment, smoke and altered runoff can affect downstream farms, reservoirs and settlements. Restoration should diagnose the original pressure first; planting trees without controlling fire, grazing or illegal cutting can lead to repeated loss. Mixed native planting, assisted natural regeneration and protection of waterways can help recovery, while community monitoring supports long-term care.",
9: "The comparison shows why emergency planning must include people outside the facility. Operators need clear alarm thresholds and authority to stop unsafe work; responders need accurate chemical or radiological information, protective equipment and evacuation routes. Public warnings must be timely and understandable. After an accident, independent health surveillance, environmental sampling, transparent communication and long-term rehabilitation are essential because effects may continue well beyond the initial release.",
10: "The cycle should be supported by documented evidence: the aspect register, legal register, objectives, training records, monitoring results, audit findings and management-review decisions. These records make it possible to see whether a control exists and whether it works. PDCA also applies after an emergency or regulatory change: the organization revises risks and controls, assigns actions and checks the revised system at its next review.",
11: "A chain is useful for following one pathway, but it cannot show the many feeding relationships found in a habitat. Arrows are drawn from the organism eaten to the consumer because they represent transfer of matter and energy. Decomposers are essential even though they are not usually placed as a simple final trophic level: they act on dead material from producers and consumers and release nutrients that producers can use again.",
12: "When drawing a pyramid, place producers at the base and label the quantity being compared. For a biomass pyramid write units such as grams per square metre; for an energy pyramid use an energy-flow unit per square metre per year. A pyramid of numbers has units of individuals. These labels make the diagram meaningful and prevent a common error: treating a large number of small organisms as more biomass or energy than a smaller number of large organisms.",
13: "These concerns reinforce one another. Climate stress can worsen water scarcity and species loss; hazardous pollution can damage health and ecosystems at the same time; and deforestation can reduce carbon storage while increasing erosion. Therefore, policy should assess cumulative effects and avoid shifting pollution from one medium or region to another. International cooperation helps coordinate shared action, while local monitoring shows whether people and ecosystems are actually benefiting.",
14: "The UV effect occurs because less stratospheric ozone absorbs less incoming radiation; it is distinct from harmful ground-level ozone in polluted air. For AI heat monitoring, historical heat events can train a model, but validation should use separate years and locations. District-level warnings should state the time horizon and uncertainty and be linked to actions such as cooling centres, drinking water, health-service readiness and work-rest guidance for outdoor labour.",
16: "Kyoto's differentiated commitments were implemented through national emissions accounting, with flexibility mechanisms intended to lower costs while preserving an overall cap or project-based reduction. A credible credit requires transparent monitoring and independent verification. The Protocol's achievement was partly institutional: it established common reporting practices and experience with carbon markets. Its limitation was political as well as technical, since the obligations and participation did not cover all major emitters on comparable terms.",
17: "NEP therefore implies a shift from reacting to pollution toward anticipating it through planning, assessment and cleaner production. It supports informed choices by making environmental information accessible and involving stakeholders before decisions are final. Its economic instruments should complement, not replace, enforceable standards. A balanced comment recognizes both its broad and integrated vision and the practical difficulty of coordinating many agencies and interests across India's states and sectors.",
18: "The transition must also match supply with demand at different times. Solar generation is strongest during daylight, whereas evening demand may peak later; storage, flexible hydropower or thermal generation, and demand response help bridge that gap. Better appliance and industrial efficiency reduce peak load. Planning must also expand transmission from resource-rich areas, improve forecasting and provide reliable access for households and productive uses while reducing pollution from the existing system.",
19: "The campaign process can be summarized as evidence, public visibility, decision pressure and follow-up. Direct action is most credible when the evidence is independently checkable and the action remains peaceful. Public attention can prompt a company to change sourcing or a government to investigate, but follow-up is needed to test whether the promised change persists. Environmental movements are thus a form of civic participation, alongside formal regulation and community stewardship.",
}

EXTRA3 = {
10: "The advantage of this model is that environmental management becomes part of normal work rather than a separate paper exercise. Planning anticipates significant impacts; operational controls reduce the chance of a release; checking reveals whether the controls are effective; and action ensures that lessons lead to change. Management review is important because senior leaders can resolve resource or responsibility gaps that an individual operator cannot. The next planning stage then uses new performance information and changed legal or operational conditions.",
11: "For example, in a pond a simple chain may be algae to insect larva to small fish to larger fish. A detritus pathway may begin with dead leaves, which are broken down by fungi and bacteria and then used by detritivores. The two pathways are connected because organisms in the grazing chain eventually become detritus. Thus the food web diagram should show several arrows and should not be mistaken for a nutrient cycle: energy moves onward, whereas nutrients are returned to the environment by decomposition.",
12: "A field ecologist chooses the pyramid according to the question being studied. Counts can show how many organisms occupy each feeding level, biomass can show how much living material is present at a moment, and energy can show the rate at which the system supports consumers. Number and biomass pyramids can be inverted under particular size or turnover relationships, so their shape must be interpreted with the organisms and units in mind. Energy is the clearest measure of transfer because losses at each level mean less energy is available to support higher consumers.",
15: "A development proposal can be assessed by asking three linked questions: does it improve livelihoods and services, can the benefits and burdens be shared fairly, and can ecosystems and resource stocks support it over time? A decision that increases short-term output but contaminates water or removes a community's resource base may undermine later prosperity. Sustainable development therefore calls for long-term assessment, consultation, transparent trade-offs and adjustment when monitoring shows unexpected harm.",
}

class TreeParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True); self.root={'tag':'root','attrs':{},'kids':[]}; self.stack=[self.root]
    def handle_starttag(self, tag, attrs):
        node={'tag':tag,'attrs':dict(attrs),'kids':[]}; self.stack[-1]['kids'].append(node)
        if tag not in ('br','img','hr','meta','link','input'): self.stack.append(node)
    def handle_startendtag(self, tag, attrs): self.handle_starttag(tag,attrs); self.handle_endtag(tag)
    def handle_endtag(self, tag):
        for i in range(len(self.stack)-1,0,-1):
            if self.stack[i]['tag']==tag: self.stack=self.stack[:i]; break
    def handle_data(self, data): self.stack[-1]['kids'].append(data)

def plain(n):
    if isinstance(n,str): return n
    if n['tag']=='br': return ' '
    return ''.join(plain(x) for x in n.get('kids',[]))
def walk(n, tag=None):
    if isinstance(n,str): return
    if tag is None or n['tag']==tag: yield n
    for x in n.get('kids',[]): yield from walk(x,tag)
def clean(s): return re.sub(r'\s+',' ',s).strip()
def rich(n):
    if isinstance(n,str): return n
    t=n['tag']; val=''.join(rich(x) for x in n.get('kids',[]))
    if t in ('b','strong'): return '**'+val+'**'
    if t in ('i','em'): return '*'+val+'*'
    if t=='br': return ' '
    return val

def parse_articles():
    html=open(SRC,encoding='utf-8').read(); chunks=html.split('<article>')[1:]
    out=[]
    for idx, chunk in enumerate(chunks[:20],1):
        parser=TreeParser(); parser.feed('<article>'+chunk.split('</article>')[0]+'</article>')
        art=next(walk(parser.root,'article'))
        a={'num':idx,'title':'','question':'','blocks':[],'nodes':[]}
        for n in walk(art):
            tag=n['tag']; cls=n['attrs'].get('class','')
            if tag=='h1': a['title']=clean(plain(n))
            elif tag=='p' and 'question' in cls: a['question']=clean(plain(n))
            elif tag=='div' and 'caption' in cls: a['blocks'].append({'type':'diagram','caption':clean(plain(n)),'nodes':[]})
            elif tag=='div' and 'node' in cls:
                txt=clean(plain(n));
                if a['blocks'] and a['blocks'][-1]['type']=='diagram': a['blocks'][-1]['nodes'].append(txt)
            elif tag=='h2':
                txt=clean(plain(n))
                if txt: a['blocks'].append({'type':'heading','text':txt})
            elif tag=='p' and 'question' not in cls and 'ref' not in cls:
                txt=clean(rich(n))
                if txt: a['blocks'].append({'type':'para','text':txt,'class':cls})
            elif tag in ('ul','ol'):
                items=[]
                for li in walk(n,'li'):
                    # Only take direct li descendants (nested list items are uncommon here).
                    if li in n.get('kids',[]): items.append(clean(rich(li)))
                if items: a['blocks'].append({'type':'list','items':items,'ordered':tag=='ol'})
            elif tag=='table':
                rows=[]
                for tr in walk(n,'tr'):
                    if tr in n.get('kids',[]):
                        rows.append([clean(plain(c)) for c in tr.get('kids',[]) if not isinstance(c,str) and c['tag'] in ('td','th')])
                if rows: a['blocks'].append({'type':'table','rows':rows})
        a['blocks']=[b for b in a['blocks'] if b.get('type')!='diagram' or b.get('caption')]
        if idx==11:
            pos=next((j+1 for j,b in enumerate(a['blocks']) if b.get('type')=='diagram'),len(a['blocks']))
            a['blocks'].insert(pos,{'type':'diagram','caption':'Food web example','nodes':[]})
        # Place a fuller exam explanation immediately before the conclusion/ref lines.
        insert=len(a['blocks'])
        for j,b in enumerate(a['blocks']):
            if b.get('class') in ('conclusion','ref'): insert=min(insert,j)
        a['blocks'][insert:insert]=[{'type':'heading','text':'Further technical explanation'},{'type':'para','text':EXTRA[idx]}]
        if idx in EXTRA2:
            insert2=next((j for j,b in enumerate(a['blocks']) if b.get('class')=='conclusion'),len(a['blocks']))
            a['blocks'].insert(insert2,{'type':'para','text':EXTRA2[idx]})
        if idx in EXTRA3:
            insert3=next((j for j,b in enumerate(a['blocks']) if b.get('class')=='conclusion'),len(a['blocks']))
            a['blocks'].insert(insert3,{'type':'para','text':EXTRA3[idx]})
        # Preserve notes/source lines outside the main body as a final source line.
        ref_nodes=[n for n in walk(art,'p') if 'ref' in n['attrs'].get('class','')]
        a['source']=clean(plain(ref_nodes[-1])) if ref_nodes else ''
        out.append(a)
    return out

def ascii_text(s):
    swaps={'–':'-','—':'-','’':"'",'‘':"'",'“':'"','”':'"','→':'->','←':'<-','×':'x','·':' / ','≥':'>=','≤':'<=','∞':'infinity','µ':'u','°':' deg '}
    for k,v in swaps.items(): s=s.replace(k,v)
    s=s.replace(' ',' ')
    return s.encode('ascii','ignore').decode('ascii')
def pdf_escape(s): return ascii_text(s).replace('\\','\\\\').replace('(','\\(').replace(')','\\)')

class Page:
    def __init__(self):
        self.ops=[]; self.y=TOP
        self.raw(f'1 1 1 rg 0 0 {W:.2f} {H:.2f} re f')
    def raw(self,s): self.ops.append(s)
    def color(self,r,g,b,stroke=False): self.raw(f'{r:.3f} {g:.3f} {b:.3f} '+('RG' if stroke else 'rg'))
    def text(self,x,top,text,size=9,font='F1',color=(.13,.16,.14)):
        self.color(*color); self.raw(f'BT /{font} {size:.2f} Tf 1 0 0 1 {x:.2f} {H-top-size:.2f} Tm ({pdf_escape(text)}) Tj ET')
    def line(self,x1,t1,x2,t2,color=(.77,.79,.75),width=.6):
        self.color(*color,stroke=True); self.raw(f'{width:.2f} w {x1:.2f} {H-t1:.2f} m {x2:.2f} {H-t2:.2f} l S')
    def rect(self,x,top,w,h,fill=(.96,.96,.94),stroke=(.82,.83,.79),radius=False):
        self.color(*fill); self.color(*stroke,stroke=True); self.raw(f'.7 w {x:.2f} {H-top-h:.2f} {w:.2f} {h:.2f} re B')
    def wrap(self,text,size,maxw,bold=False):
        tokens=[]; isbold=False
        for part in re.split(r'(\*\*.*?\*\*)',text):
            if part.startswith('**') and part.endswith('**'): tokens.extend((w,True) for w in part[2:-2].split())
            elif part:
                tokens.extend((w,isbold) for w in part.replace('*','').split())
        lines=[]; cur=[]; used=0.0
        for word,b in tokens:
            width=text_width(word,size,bold=(b or bold))
            if cur and used+width>maxw:
                lines.append(cur);cur=[];used=0
            cur.append((word,b)); used+=width+size*.278
        if cur: lines.append(cur)
        return lines
    def rich_line(self,x,top,line,size=9,color=(.13,.16,.14)):
        xx=x
        for word,bold in line:
            self.text(xx,top,word,size,'F2' if bold else 'F1',color)
            xx+=text_width(word,size,bold)+size*.278

def wrap_plain(text,size,width):
    words=ascii_text(text).split(); lines=[]; cur=''; used=0
    for word in words:
        w=text_width(word,size)
        if cur and used+size*.278+w>width:
            lines.append(cur);cur=word;used=w
        else:
            cur=(cur+' '+word).strip();used+=w+(size*.278 if cur!=word else 0)
    if cur: lines.append(cur)
    return lines

def draw_flow(p, caption, nodes, top):
    if not nodes: nodes=['Identify','Plan','Implement','Review']
    p.text(LEFT,top,caption.upper(),8.0,'F2',(.33,.39,.34)); top+=15
    n=min(len(nodes),5); gap=10; boxw=(PAGE_W-gap*(n-1))/n; boxh=45
    for i,label in enumerate(nodes[:n]):
        x=LEFT+i*(boxw+gap); p.rect(x,top,boxw,boxh,(.92,.94,.91),(.61,.68,.62))
        lines=wrap_plain(label,7.3,boxw-8)[:3]; lh=9
        y=top+(boxh-len(lines)*lh)/2
        for line in lines:p.text(x+4,y,line,7.3,'F1',(.17,.23,.19));y+=lh
        if i<n-1:
            mid=top+boxh/2;p.line(x+boxw+1,mid,x+boxw+gap-2,mid,(.68,.39,.23),1.1)
            p.raw(f'0.68 0.39 0.23 rg {x+boxw+gap-2:.2f} {H-mid-2:.2f} m {x+boxw+gap-7:.2f} {H-mid+1:.2f} l {x+boxw+gap-7:.2f} {H-mid-5:.2f} l f')
    return top+boxh+11

def draw_pyramid(p,top):
    p.text(LEFT,top,'TROPHIC LEVELS: PYRAMID OF ENERGY (ALWAYS UPRIGHT)',8.0,'F2',(.33,.39,.34));top+=14
    widths=[110,170,230,290]; labels=['Top consumers','Secondary consumers','Primary consumers','Producers']
    center=LEFT+PAGE_W/2
    for i,(w,label) in enumerate(zip(widths,labels)):
        x=center-w/2; y=top+i*21
        p.color(.92-.03*i,.94-.025*i,.91-.02*i);p.color(.61,.68,.62,True)
        p.raw(f'.7 w {center-(w-18)/2:.2f} {H-y:.2f} m {center+(w-18)/2:.2f} {H-y:.2f} l {center+w/2:.2f} {H-y-18:.2f} l {center-w/2:.2f} {H-y-18:.2f} l h B')
        p.text(center-w/2+8,y+3,label,7.5,'F2',(.17,.23,.19))
    return top+4*21+7

def draw_foodweb(p,top):
    p.text(LEFT,top,'GRASSLAND FOOD WEB  |  arrows point from food to consumer',8.0,'F2',(.33,.39,.34));top+=15
    centers=[(LEFT+40,top+30),(LEFT+145,top+12),(LEFT+145,top+50),(LEFT+270,top+12),(LEFT+270,top+50),(LEFT+PAGE_W-40,top+30)]
    labels=['Grass / seeds','Grasshopper','Rabbit / mouse','Frog / bird','Snake / fox','Hawk']
    for (cx,cy),lab in zip(centers,labels):
        p.rect(cx-38,cy-10,76,22,(.92,.94,.91),(.61,.68,.62))
        p.text(cx-34,cy-3,lab,6.9,'F1',(.17,.23,.19))
    for a,b in [(0,1),(0,2),(1,3),(1,4),(2,4),(3,5),(4,5)]:
        x1,y1=centers[a];x2,y2=centers[b];p.line(x1+39,y1,x2-40,y2,(.68,.39,.23),.9)
    return top+63

def draw_table(p,rows,top,font=7.1):
    if not rows:return top
    cols=max(len(r) for r in rows); widths=([PAGE_W*.18,PAGE_W*.39,PAGE_W*.43] if cols==3 else [PAGE_W/cols]*cols)
    if cols!=3: widths=[PAGE_W/cols]*cols
    for ri,row in enumerate(rows):
        cells=[row[i] if i<len(row) else '' for i in range(cols)]
        wrapped=[wrap_plain(c,font,widths[i]-7) for i,c in enumerate(cells)]
        maxlines=max([len(x) for x in wrapped]+[1]); rowh=max(19,maxlines*(font+2)+7)
        x=LEFT
        for ci,lines in enumerate(wrapped):
            bg=(.22,.30,.26) if ri==0 else ((.97,.97,.95) if ri%2 else (.93,.95,.92))
            p.rect(x,top,widths[ci],rowh,bg,(.78,.81,.77))
            for li,line in enumerate(lines):
                p.text(x+3,top+4+li*(font+2),line,font,'F2' if ri==0 or ci==0 else 'F1',(1,1,1) if ri==0 else (.16,.20,.17))
            x+=widths[ci]
        top+=rowh
    return top+5

def draw_article(a):
    p=Page();top=TOP
    p.text(LEFT,top,'ENVIRONMENTAL MANAGEMENT  /  EXAM ANSWERS',7,'F2',(.40,.44,.40))
    p.text(W-RIGHT-65,top,f'Q {a["num"]:02d} / 20',7,'F2',(.40,.44,.40));top+=14
    p.line(LEFT,top,W-RIGHT,top,(.72,.76,.71),.7);top+=9
    title_lines=wrap_plain(a['title'],16,PAGE_W)
    for line in title_lines:p.text(LEFT,top,line,16,'F2',(.12,.19,.15));top+=20
    top+=3
    qlines=wrap_plain(a['question'],9.1,PAGE_W-15); qh=max(30,len(qlines)*11+10)
    p.rect(LEFT,top,PAGE_W,qh,(.96,.96,.94),(.86,.85,.81))
    for i,line in enumerate(qlines): p.text(LEFT+8,top+5+i*11,line,9.1,'F3',(.36,.39,.36))
    top+=qh+10

    def body_para(txt,size=9.15,leading=11.2,indent=0):
        nonlocal top
        lines=p.wrap(txt,size,PAGE_W-indent,bold=False)
        for line in lines:
            p.rich_line(LEFT+indent,top,line,size); top+=leading
        top+=4
    def heading(txt):
        nonlocal top
        top+=2;p.text(LEFT,top,ascii_text(txt).upper(),8.3,'F2',(.25,.35,.28));top+=12
    for block in a['blocks']:
        typ=block['type']
        if typ=='heading': heading(block['text'])
        elif typ=='para':
            cls=block.get('class','')
            if cls=='conclusion':
                top+=2
                lines=p.wrap(block['text'],9.7,PAGE_W-16,bold=True); boxh=len(lines)*12+10
                p.rect(LEFT,top,PAGE_W,boxh,(.95,.94,.91),(.78,.50,.31))
                for line in lines:p.rich_line(LEFT+8,top+4,line,9.7,(.18,.24,.19));top+=12
                top+=8
            elif cls=='note':
                lines=p.wrap(block['text'],8.4,PAGE_W-14);boxh=len(lines)*10+9
                p.rect(LEFT,top,PAGE_W,boxh,(.92,.95,.92),(.79,.84,.79))
                for line in lines:p.rich_line(LEFT+7,top+4,line,8.4,(.24,.29,.25));top+=10
                top+=5
            else: body_para(block['text'],10.2 if cls=='lead' else 9.8,12.4 if cls=='lead' else 12.0)
        elif typ=='list':
            for j,item in enumerate(block['items'],1):
                prefix=f'{j}. ' if block.get('ordered') else '- '
                body_para(prefix+item,9.4,11.5,5)
        elif typ=='table':
            top=draw_table(p,block['rows'],top,8.0 if a['num'] in (1,9) else 8.2)
        elif typ=='diagram':
            if a['num']==11:
                top=draw_flow(p,block['caption'],block['nodes'],top) if 'chain' in block['caption'].lower() else draw_foodweb(p,top)
            elif a['num']==12:
                if 'pyramid' in block['caption'].lower(): top=draw_pyramid(p,top)
                else: top=draw_flow(p,block['caption'],block['nodes'],top)
            else: top=draw_flow(p,block['caption'],block['nodes'],top)
        if top>H-BOTTOM-36:
            # Content should be compact enough for one page; font size remains readable.
            pass
    if a['source']:
        lines=wrap_plain(a['source'],6.9,PAGE_W)
        p.line(LEFT,top+2,W-RIGHT,top+2,(.80,.81,.77),.5)
        src_top=top+5
        for line in lines[:2]:p.text(LEFT,src_top,line,6.6,'F1',(.34,.39,.35));src_top+=8
    p.line(LEFT,H-BOTTOM-5,W-RIGHT,H-BOTTOM-5,(.83,.83,.80),.5)
    p.text(LEFT,H-BOTTOM,'Study answer | Note page references refer to the supplied PDF',6.4,'F1',(.42,.45,.42))
    p.text(W-RIGHT-15,H-BOTTOM,f'{a["num"]}',7,'F2',(.25,.30,.26))
    p.end_y=top
    return p

def build_pdf(pages,path):
    objs=[]
    def add(b):objs.append(b);return len(objs)
    catalog=add(b'');pages_id=add(b'');f1=add(b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');f2=add(b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');f3=add(b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>')
    page_ids=[]
    for p in pages:
        data='\n'.join(p.ops).encode('latin-1','replace');comp=zlib.compress(data)
        stream_id=add(b'<< /Length '+str(len(comp)).encode()+b' /Filter /FlateDecode >>\nstream\n'+comp+b'\nendstream')
        page_id=add(f'<< /Type /Page /Parent {pages_id} 0 R /MediaBox [0 0 {W:.2f} {H:.2f}] /Resources << /Font << /F1 {f1} 0 R /F2 {f2} 0 R /F3 {f3} 0 R >> >> /Contents {stream_id} 0 R >>'.encode())
        page_ids.append(page_id)
    objs[catalog-1]=f'<< /Type /Catalog /Pages {pages_id} 0 R >>'.encode()
    objs[pages_id-1]=(f'<< /Type /Pages /Kids ['+' '.join(f'{i} 0 R' for i in page_ids)+f'] /Count {len(page_ids)} >>').encode()
    out=bytearray(b'%PDF-1.5\n%\xe2\xe3\xcf\xd3\n'); offsets=[0]
    for i,obj in enumerate(objs,1):
        offsets.append(len(out));out.extend(f'{i} 0 obj\n'.encode());out.extend(obj);out.extend(b'\nendobj\n')
    xref=len(out);out.extend(f'xref\n0 {len(objs)+1}\n'.encode());out.extend(b'0000000000 65535 f \n')
    for off in offsets[1:]:out.extend(f'{off:010d} 00000 n \n'.encode())
    out.extend(f'trailer\n<< /Size {len(objs)+1} /Root {catalog} 0 R /Info << /Title (Environmental Management - Expanded Exam Answers) /Author (OpenAI) >> >>\nstartxref\n{xref}\n%%EOF'.encode())
    open(path,'wb').write(out)

def draw_references():
    p=Page();top=TOP
    p.text(LEFT,top,'ENVIRONMENTAL MANAGEMENT  /  EXAM ANSWERS',7,'F2',(.40,.44,.40));top+=18
    p.text(LEFT,top,'Supplementary Sources',16,'F2',(.12,.19,.15));top+=25
    intro='The uploaded module notes are the primary source. The following external references supplement topics that are not fully explained in the notes or require dated/current information.'
    for line in wrap_plain(intro,9.8,PAGE_W):p.text(LEFT,top,line,9.8,'F1',(.13,.16,.14));top+=12
    top+=8
    refs=[
        'S1-S6. India Code: Air Act 1981; Water Act 1974; Environment (Protection) Act 1986; Forest (Conservation) Act 1980; Wild Life (Protection) Act 1972; Factories Act 1948.',
        'S7. United Nations Framework Convention on Climate Change (UNFCCC), The Kyoto Protocol.',
        'S8. Ministry of Environment, Forest and Climate Change, National Environment Policy 2006.',
        'S9. International Organization for Standardization, ISO 14001:2026. Follow the edition specified by your course.',
        'S10. India Meteorological Department, Heat Wave FAQ and heatwave guidance.',
        'S11. Indian Council of Medical Research, Bhopal Gas Disaster technical report.',
        'S12. International Atomic Energy Agency, post-accident review of the Chernobyl accident.',
        'S13. Greenpeace, Our History.',
        'S14. Ministry of New and Renewable Energy, installed capacity at 31 March 2025.',
        'S15. United Nations Environment Programme, sustainable development overview.',
        'S16. World Meteorological Organization, Artificial Intelligence and weather forecasting.',
    ]
    for ref in refs:
        lines=wrap_plain(ref,9.2,PAGE_W-14)
        p.text(LEFT,top,'- ',9.2,'F2',(.25,.35,.28))
        for i,line in enumerate(lines):p.text(LEFT+13,top+i*12,line,9.2,'F1',(.13,.16,.14))
        top+=len(lines)*12+7
    top+=4
    p.line(LEFT,top,W-RIGHT,top,(.80,.81,.77),.5);top+=7
    convention='Page references in each answer refer to PDF page numbers in the supplied 175-page module file, not printed textbook page numbers. For current legal or standard editions, use the edition named by your university.'
    for line in wrap_plain(convention,8.5,PAGE_W):p.text(LEFT,top,line,8.5,'F1',(.34,.39,.35));top+=11
    p.line(LEFT,H-BOTTOM-5,W-RIGHT,H-BOTTOM-5,(.83,.83,.80),.5)
    p.text(LEFT,H-BOTTOM,'Supplementary references',6.4,'F1',(.42,.45,.42));p.text(W-RIGHT-15,H-BOTTOM,'21',7,'F2',(.25,.30,.26))
    p.end_y=top;return p

articles=parse_articles()
pages=[draw_article(a) for a in articles]
pages.append(draw_references())
build_pdf(pages,OUT)
print('pages',len(pages),'bytes',os.path.getsize(OUT))
for a,p in zip(articles,pages): print(a['num'],a['title'],'end_y',round(p.end_y), 'words',sum(len(re.findall(r'\w+',b.get('text',''))) for b in a['blocks']))
