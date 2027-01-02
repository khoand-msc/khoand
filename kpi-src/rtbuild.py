import pandas as pd,json,numpy as np,sys
# usage: rtbuild.py out.xlsx ctdh1.pkl ctdh2.pkl ...  (31/12 orders appended to data_29)
d=pd.read_pickle('/tmp/d29.pkl');S=json.load(open('/home/claude/kpi/state_live.json'))
x=pd.concat([pd.read_pickle(p) for p in sys.argv[2:]])
hy=set(x[x['Trạng thái'].str.startswith('Đã hủy')]['Mã SO'])&set(d.ORDER_NUM)
print('drop cancelled from data_29',hy,round(d[d.ORDER_NUM.isin(hy)]['Sales Before Discount'].sum()));d=d[~d.ORDER_NUM.isin(hy)]
x=x[x.dt>='2026-12-31']
x=x[~x['Trạng thái'].str.startswith('Đã hủy')]
assert not set(x['Mã SO'])&set(d.ORDER_NUM)
sm=d.groupby('SM CODE')[['POS_CODE','SS NAME','SM_NAME','SALE TEAM']].first()
oc=d.assign(OC=d.OUTLET_CODE.astype('Int64').astype(str)).groupby('OC')[['OUTLET NAME','par_ou_cd','ward','x_msc_business_type_l1','x_msc_business_type_l2','x_msc_business_type_l3']].first()
mcp={o[0]:o for o in S['mcp']['outlets']}
it=d.groupby('ITEM_CODE').agg(SUB_DIVISION=('SUB_DIVISION','first'),BRAND_DESC=('BRAND_DESC','first'),OBJ=('DMS OBJ','first'),ITEM_DESC=('ITEM_DESC','first'),pc=('Total Pieces (Sales & Promo) ','sum'),cs=('Total Cases (Sales & Promo) ','sum'))
it['ppc']=(it.pc/it.cs).round();im=S['sales']['im'];rows=[];miss=set()
for _,r in x.iterrows():
  k=str(int(r['Mã cửa hàng'])) if not isinstance(r['Mã cửa hàng'],str) else r['Mã cửa hàng']
  s_=sm.loc[r['Mã NVBH']];c=r['Mã sản phẩm']
  if k in oc.index:o=oc.loc[k].to_dict()
  else:
    m=mcp.get(k);miss.add(k) if not m else None
    o={'OUTLET NAME':r['Tên cửa hàng'],'par_ou_cd':float(k) if k.isdigit() else k,'ward':m[3] if m else '','x_msc_business_type_l1':('Kênh On Premise' if m and m[4]=='ON' else 'Kênh Off Premise'),'x_msc_business_type_l2':'Kênh truyền thống','x_msc_business_type_l3':''}
  if c in it.index:t=it.loc[c];sub,br,obj,desc,ppc=t.SUB_DIVISION,t.BRAND_DESC,t.OBJ,t.ITEM_DESC,t.ppc
  else:
    v=im.get(c,[None,None,r['Tên sản phẩm']]);sub,br,obj,desc=None,None,v[0],r['Tên sản phẩm'];ppc=np.nan;miss.add(c)
  pcs=float(r['Tổng SL (ĐVT Lẻ)']);free='Y' if r['Khuyến mại']=='Y' else 'N'
  if free=='Y' and str(c).startswith('03OT005'):pcs=1.0
  moqv=(im.get(c) or [None,None])[1];moq='Y' if free=='Y' or moqv is None or pcs>=moqv else 'N'
  b=float(r['Thành tiền'] or 0);sa=float(r['Tổng tiền'] or 0)
  rows.append({'SS NAME':s_['SS NAME'],'SM CODE':r['Mã NVBH'],'SM_NAME':s_['SM_NAME'],'POS_CODE':s_['POS_CODE'],'SALE TEAM':s_['SALE TEAM'],'ORDER_NUM':r['Mã SO'],'ORDER_DT':pd.Timestamp('2026-12-31'),'FREE_ITEM_FLAG':free,'STATUS_CD':'Allocated','OUTLET_CODE':float(k) if k.isdigit() else k,**o,'SUB_DIVISION':sub,'BRAND_DESC':br,'DMS OBJ':obj,'ITEM_CODE':c,'ITEM_DESC':desc,'MOQ_FLAG':moq,'Total Cases (Sales & Promo) ':pcs/ppc if ppc==ppc and ppc else 0,'Total Pieces (Sales & Promo) ':pcs,'Sales Before Discount':b,'Sales After Discount':sa,'Discount value':b-sa})
n=pd.DataFrame(rows)[list(d.columns)]
print('new rows',len(n),'orders',n.ORDER_NUM.nunique(),'b',round(n['Sales Before Discount'].sum()),'unmapped',miss)
print(n.groupby(n.POS_CODE.str[-2:]).agg(o=('ORDER_NUM','nunique'),b=('Sales Before Discount','sum')).round().to_string())
pd.concat([d,n],ignore_index=True).to_excel(sys.argv[1],index=False)
